/**
 * games.controller.js
 * 
 * Controller for game/schedule-related API endpoints.
 * Handles:
 * - getGamesByLeagueId: Fetch all games for a league
 * - generateSchedule: Auto-generate round-robin schedule
 * - getUpcomingGames: Get games scheduled in the future
 * - updateGameScore: Update scores for a completed game
 */

const { isValidObjectId } = require("mongoose");
const League = require("../models/leagues.model");
const Game = require("../models/games.model");
const Team = require("../models/teams.model");

/**
 * GET /api/games/leagues/:leagueId
 * Fetch all games for a specific league
 */
const getGamesByLeagueId = async (req, res) => {
  try {
    const { leagueId } = req.params;

    // Validate ID
    if (!isValidObjectId(leagueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid league id.",
      });
    }

    // Check league exists
    const league = await League.findById(leagueId);

    if (!league) {
      return res.status(404).json({
        success: false,
        message: "League not found.",
      });
    }

    // Get games
    const games = await Game.find({ league: leagueId })
      .populate("homeTeam", "name teamName")
      .populate("awayTeam", "name teamName")
      .populate("byeTeam", "name teamName")
      .sort({ week: 1, createdAt: 1 });

    return res.status(200).json({
      success: true,
      league: {
        _id: league._id,
        name: league.name,
      },
      games,
    });
  } catch (error) {
    console.error("Get games by league error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
    });
  }
};

/**
 * POST /api/games/leagues/:leagueId/generate
 * Auto-generate a round-robin schedule for all teams in the league
 * 
 * Algorithm: Round-robin tournament scheduling
 * - Each team plays every other team once (single round-robin)
 * - Handles odd number of teams with bye weeks
 * - Distributes games evenly across the season dates
 */
const generateSchedule = async (req, res) => {
  try {
    const { leagueId } = req.params;

    // Validate league ID
    if (!isValidObjectId(leagueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid league id.",
      });
    }

    // Find the league
    const league = await League.findById(leagueId);
    if (!league) {
      return res.status(404).json({
        success: false,
        message: "League not found.",
      });
    }

    // Get all active teams in the league
    const teams = await Team.find({ league: leagueId, isActive: true });
    
    if (teams.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Need at least 2 teams to generate a schedule.",
      });
    }

    // Check if schedule already exists
    const existingGames = await Game.find({ league: leagueId });
    if (existingGames.length > 0) {
      // Delete existing schedule if regenerating
      await Game.deleteMany({ league: leagueId });
    }

    // Get team IDs for scheduling
    let teamIds = teams.map(t => t._id.toString());
    
    // If odd number of teams, add a "BYE" placeholder
    const hasbye = teamIds.length % 2 !== 0;
    if (hasbye) {
      teamIds.push("BYE");
    }

    const numTeams = teamIds.length;
    const numRounds = numTeams - 1; // Each team plays n-1 games in single round-robin
    const gamesPerRound = numTeams / 2;

    // Calculate game dates based on season
    const seasonStart = new Date(league.seasonStart);
    const seasonEnd = new Date(league.seasonEnd);
    const totalDays = Math.floor((seasonEnd - seasonStart) / (1000 * 60 * 60 * 24));
    const daysBetweenRounds = Math.floor(totalDays / numRounds) || 7; // Default to weekly

    // Round-robin algorithm using rotation
    // Fix first team, rotate others
    const games = [];
    const fixed = teamIds[0];
    let rotating = teamIds.slice(1);

    for (let round = 0; round < numRounds; round++) {
      // Calculate game date for this round
      const gameDate = new Date(seasonStart);
      gameDate.setDate(gameDate.getDate() + (round * daysBetweenRounds));

      // Create pairings for this round
      const roundTeams = [fixed, ...rotating];
      
      for (let i = 0; i < gamesPerRound; i++) {
        const home = roundTeams[i];
        const away = roundTeams[numTeams - 1 - i];

        // Handle bye weeks
        if (home === "BYE") {
          games.push({
            league: leagueId,
            week: round + 1,
            gameDate: gameDate,
            isByeMatch: true,
            byeTeam: away,
            homeTeam: null,
            awayTeam: null,
            status: "scheduled",
          });
        } else if (away === "BYE") {
          games.push({
            league: leagueId,
            week: round + 1,
            gameDate: gameDate,
            isByeMatch: true,
            byeTeam: home,
            homeTeam: null,
            awayTeam: null,
            status: "scheduled",
          });
        } else {
          // Alternate home/away based on round to balance
          const isHomeFirst = round % 2 === 0;
          games.push({
            league: leagueId,
            week: round + 1,
            gameDate: gameDate,
            homeTeam: isHomeFirst ? home : away,
            awayTeam: isHomeFirst ? away : home,
            isByeMatch: false,
            status: "scheduled",
          });
        }
      }

      // Rotate teams (keep first fixed, rotate the rest)
      rotating = [rotating[rotating.length - 1], ...rotating.slice(0, -1)];
    }

    // Insert all games into database
    const createdGames = await Game.insertMany(games);

    // Populate team names for response
    const populatedGames = await Game.find({ league: leagueId })
      .populate("homeTeam", "name")
      .populate("awayTeam", "name")
      .populate("byeTeam", "name")
      .sort({ week: 1, gameDate: 1 });

    return res.status(201).json({
      success: true,
      message: `Schedule generated successfully! ${createdGames.length} games created.`,
      totalGames: createdGames.length,
      totalWeeks: numRounds,
      games: populatedGames,
    });
  } catch (error) {
    console.error("Generate schedule error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

/**
 * GET /api/games/leagues/:leagueId/upcoming
 * Get upcoming games (scheduled games with future dates)
 */
const getUpcomingGames = async (req, res) => {
  try {
    const { leagueId } = req.params;
    const { limit = 10 } = req.query;

    if (!isValidObjectId(leagueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid league id.",
      });
    }

    const now = new Date();

    // Find upcoming scheduled games
    const games = await Game.find({
      league: leagueId,
      status: "scheduled",
      isByeMatch: false,
      gameDate: { $gte: now },
    })
      .populate("homeTeam", "name coach")
      .populate("awayTeam", "name coach")
      .sort({ gameDate: 1 })
      .limit(parseInt(limit));

    return res.status(200).json({
      success: true,
      games,
    });
  } catch (error) {
    console.error("Get upcoming games error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
    });
  }
};

/**
 * PUT /api/games/:gameId/score
 * Update the score for a game
 */
const updateGameScore = async (req, res) => {
  try {
    const { gameId } = req.params;
    const { scoreHome, scoreAway, status } = req.body;

    if (!isValidObjectId(gameId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid game id.",
      });
    }

    const game = await Game.findById(gameId);
    if (!game) {
      return res.status(404).json({
        success: false,
        message: "Game not found.",
      });
    }

    // Update scores
    if (scoreHome !== undefined) game.scoreHome = scoreHome;
    if (scoreAway !== undefined) game.scoreAway = scoreAway;
    if (status) game.status = status;

    await game.save();

    // Return populated game
    const updatedGame = await Game.findById(gameId)
      .populate("homeTeam", "name")
      .populate("awayTeam", "name");

    return res.status(200).json({
      success: true,
      message: "Game score updated successfully.",
      game: updatedGame,
    });
  } catch (error) {
    console.error("Update game score error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
    });
  }
};

/**
 * DELETE /api/games/leagues/:leagueId
 * Delete all games for a league (clear schedule)
 */
const clearSchedule = async (req, res) => {
  try {
    const { leagueId } = req.params;

    if (!isValidObjectId(leagueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid league id.",
      });
    }

    const result = await Game.deleteMany({ league: leagueId });

    return res.status(200).json({
      success: true,
      message: `Schedule cleared. ${result.deletedCount} games removed.`,
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error("Clear schedule error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
    });
  }
};

module.exports = { 
  getGamesByLeagueId, 
  generateSchedule, 
  getUpcomingGames,
  updateGameScore,
  clearSchedule,
};

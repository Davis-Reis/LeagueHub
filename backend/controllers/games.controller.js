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
      .populate("homeTeam", "name teamName players")
      .populate("awayTeam", "name teamName players")
      .populate("byeTeam", "name teamName players")
      .sort({ week: 1, createdAt: 1 });

    const seasonStart = new Date(league.seasonStart);
    const seasonEnd = new Date(league.seasonEnd);

    seasonStart.setHours(0, 0, 0, 0);
    seasonEnd.setHours(0, 0, 0, 0);

    const totalDays =
      Math.floor((seasonEnd - seasonStart) / (1000 * 60 * 60 * 24)) + 1;

    const mode = totalDays <= 7 ? "tournament" : "league";

    return res.status(200).json({
      success: true,
      league: {
        _id: league._id,
        name: league.name,
      },
      mode,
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
    let teamIds = teams.map((t) => t._id.toString());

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

    const startDay = new Date(seasonStart);
    startDay.setHours(0, 0, 0, 0);

    const endDay = new Date(seasonEnd);
    endDay.setHours(0, 0, 0, 0);

    const totalSeasonDays =
      Math.floor((endDay - startDay) / (1000 * 60 * 60 * 24)) + 1;

    const isTournament = totalSeasonDays <= 7;

    // Round-robin algorithm using rotation
    // Fix first team, rotate others
    const games = [];
    const fixed = teamIds[0];
    let rotating = teamIds.slice(1);

    let roundsPerDay = 1;
    let daysBetweenRounds = 7;

    if (isTournament) {
      roundsPerDay = Math.ceil(numRounds / totalSeasonDays);
    } else {
      // spread rounds across the season
      const totalGaps = Math.max(1, numRounds - 1);
      daysBetweenRounds = Math.max(
        1,
        Math.floor((totalSeasonDays - 1) / totalGaps),
      );
    }

    for (let round = 0; round < numRounds; round++) {
      // Calculate game date for this round
      const gameDate = new Date(startDay);
      let weekNumber;
      const roundNumber = round + 1;

      if (isTournament) {
        const dayOffset = Math.floor(round / roundsPerDay);
        gameDate.setDate(startDay.getDate() + dayOffset);

        // for tournament mode, week is basically day bucket
        weekNumber = dayOffset + 1;
      } else {
        gameDate.setDate(startDay.getDate() + round * daysBetweenRounds);
        weekNumber = round + 1;
      }

      // Create pairings for this round
      const roundTeams = [fixed, ...rotating];

      for (let i = 0; i < gamesPerRound; i++) {
        const home = roundTeams[i];
        const away = roundTeams[numTeams - 1 - i];

        // Handle bye weeks
        if (home === "BYE") {
          games.push({
            league: leagueId,
            week: weekNumber,
            round: roundNumber,
            gameDate,
            gameTime: "",
            isByeMatch: true,
            byeTeam: away,
            homeTeam: null,
            awayTeam: null,
            status: "scheduled",
          });
        } else if (away === "BYE") {
          games.push({
            league: leagueId,
            week: weekNumber,
            round: roundNumber,
            gameDate,
            gameTime: "",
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
            week: weekNumber,
            round: roundNumber,
            gameDate,
            gameTime: "",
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
    await Game.insertMany(games);

    // Populate team names for response
    const populatedGames = await Game.find({ league: leagueId })
      .populate("homeTeam", "name teamName players")
      .populate("awayTeam", "name teamName players")
      .populate("byeTeam", "name teamName players")
      .sort({ gameDate: 1, round: 1, createdAt: 1 });

    return res.status(201).json({
      success: true,
      message: `Schedule generated successfully! ${populatedGames.length} games created.`,
      mode: isTournament ? "tournament" : "league",
      totalGames: populatedGames.length,
      totalRounds: numRounds,
      totalDays: totalSeasonDays,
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

    // Store old scores for event logging
    const oldScoreHome = game.scoreHome;
    const oldScoreAway = game.scoreAway;

    // Update scores
    if (scoreHome !== undefined) game.scoreHome = scoreHome;
    if (scoreAway !== undefined) game.scoreAway = scoreAway;
    if (status) game.status = status;

    // Record events for score changes
    if (scoreHome !== undefined && scoreHome !== oldScoreHome) {
      game.eventLog.push({
        type: "goal",
        team: "home",
        oldScore: { home: oldScoreHome, away: oldScoreAway },
        newScore: { home: game.scoreHome, away: game.scoreAway },
        description: `Home team scored (was ${oldScoreHome}, now ${game.scoreHome})`,
      });
    }

    if (scoreAway !== undefined && scoreAway !== oldScoreAway) {
      game.eventLog.push({
        type: "goal",
        team: "away",
        oldScore: { home: oldScoreHome, away: oldScoreAway },
        newScore: { home: game.scoreHome, away: game.scoreAway },
        description: `Away team scored (was ${oldScoreAway}, now ${game.scoreAway})`,
      });
    }

    // Record status changes
    if (status && status !== game.status) {
      if (status === "live") {
        game.eventLog.push({
          type: "game_started",
          description: "Game started live",
        });
      } else if (status === "completed") {
        game.eventLog.push({
          type: "game_ended",
          description: "Game ended",
        });
      }
    }

    await game.save();

    // Return populated game
    const updatedGame = await Game.findById(gameId)
      .populate("homeTeam", "name teamName players")
      .populate("awayTeam", "name teamName players");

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
 * PUT /api/games/:gameId/details
 * Update schedule details for a game
 */
const updateGameDetails = async (req, res) => {
  try {
    const { gameId } = req.params;
    const { gameDate, gameTime, location, week, round, status } = req.body;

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

    if (gameDate !== undefined) {
      if (!gameDate) {
        game.gameDate = null;
      } else {
        const parsedDate = new Date(gameDate);
        if (Number.isNaN(parsedDate.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid game date.",
          });
        }
        game.gameDate = parsedDate;
      }
    }

    if (gameTime !== undefined) {
      game.gameTime = String(gameTime).trim();
    }

    if (location !== undefined) {
      game.location = String(location).trim();
    }

    if (week !== undefined) {
      const parsedWeek = Number(week);
      if (!Number.isInteger(parsedWeek) || parsedWeek <= 0) {
        return res.status(400).json({
          success: false,
          message: "Week must be a positive integer.",
        });
      }
      game.week = parsedWeek;
    }

    if (round !== undefined) {
      const parsedRound = Number(round);
      if (!Number.isInteger(parsedRound) || parsedRound <= 0) {
        return res.status(400).json({
          success: false,
          message: "Round must be a positive integer.",
        });
      }
      game.round = parsedRound;
    }

    if (status !== undefined) {
      game.status = status;
    }

    await game.save();

    const updatedGame = await Game.findById(gameId)
      .populate("homeTeam", "name teamName players")
      .populate("awayTeam", "name teamName players")
      .populate("byeTeam", "name teamName players");

    return res.status(200).json({
      success: true,
      message: "Game details updated successfully.",
      game: updatedGame,
    });
  } catch (error) {
    console.error("Update game details error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Server error! Please try again.",
      error: error.message,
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

/**
 * PUT /api/games/:gameId/start
 * Start a live game
 */
const startLiveGame = async (req, res) => {
  try {
    const { gameId } = req.params;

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

    if (game.status !== "scheduled") {
      return res.status(400).json({
        success: false,
        message: "Game must be scheduled to start live.",
      });
    }

    game.status = "live";
    game.eventLog.push({
      type: "game_started",
      description: "Game started live",
    });
    await game.save();

    const updatedGame = await Game.findById(gameId)
      .populate("homeTeam", "name teamName players")
      .populate("awayTeam", "name teamName players")
      .populate("league", "name sportType");

    return res.status(200).json({
      success: true,
      message: "Game started live.",
      game: updatedGame,
    });
  } catch (error) {
    console.error("Start live game error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
    });
  }
};

/**
 * PUT /api/games/:gameId/end
 * End a live game
 */
const endLiveGame = async (req, res) => {
  try {
    const { gameId } = req.params;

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

    if (game.status !== "live") {
      return res.status(400).json({
        success: false,
        message: "Game must be live to end.",
      });
    }

    game.status = "completed";
    game.eventLog.push({
      type: "game_ended",
      description: "Game ended",
    });
    await game.save();

    const updatedGame = await Game.findById(gameId)
      .populate("homeTeam", "name teamName players")
      .populate("awayTeam", "name teamName players")
      .populate("league", "name sportType");

    return res.status(200).json({
      success: true,
      message: "Game ended.",
      game: updatedGame,
    });
  } catch (error) {
    console.error("End live game error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
    });
  }
};

/**
 * GET /api/games/live
 * Get all live games (public route)
 */
const getLiveGames = async (req, res) => {
  try {
    const liveGames = await Game.find({ status: "live" })
      .populate("homeTeam", "name")
      .populate("awayTeam", "name")
      .populate("league", "name sportType")
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      games: liveGames,
    });
  } catch (error) {
    console.error("Get live games error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
    });
  }
};

/**
 * GET /api/games/:gameId/events
 * Get event log for a specific game
 */
const getGameEvents = async (req, res) => {
  try {
    const { gameId } = req.params;

    if (!isValidObjectId(gameId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid game id.",
      });
    }

    const game = await Game.findById(gameId)
      .populate("homeTeam", "name")
      .populate("awayTeam", "name")
      .populate("league", "name");

    if (!game) {
      return res.status(404).json({
        success: false,
        message: "Game not found.",
      });
    }

    return res.status(200).json({
      success: true,
      game: {
        _id: game._id,
        homeTeam: game.homeTeam,
        awayTeam: game.awayTeam,
        league: game.league,
      },
      events: game.eventLog.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)),
    });
  } catch (error) {
    console.error("Get game events error:", error);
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
  updateGameDetails,
  clearSchedule,
  startLiveGame,
  endLiveGame,
  getLiveGames,
  getGameEvents,
};

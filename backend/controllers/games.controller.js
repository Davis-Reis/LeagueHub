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
      .populate("homeTeam", "name teamName coach players")
      .populate("awayTeam", "name teamName coach players")
      .populate("byeTeam", "name teamName coach players")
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
      .populate("homeTeam", "name teamName coach players")
      .populate("awayTeam", "name teamName coach players")
      .populate("byeTeam", "name teamName coach players")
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
      .populate("homeTeam", "name teamName coach players")
      .populate("awayTeam", "name teamName coach players")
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

const POINTS_PER_WIN = 3;
const POINTS_PER_TIE = 1;

/**
 * GET /api/games/leagues/:leagueId/standings
 * League table: rank teams by points, then goal difference, then goals scored.
 * Only completed head-to-head games count (bye weeks excluded).
 */
const getLeagueStandings = async (req, res) => {
  try {
    const { leagueId } = req.params;

    if (!isValidObjectId(leagueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid league id.",
      });
    }

    const league = await League.findById(leagueId);
    if (!league) {
      return res.status(404).json({
        success: false,
        message: "League not found.",
      });
    }

    const teamDocs = await Team.find({ league: leagueId, isActive: true }).sort({
      name: 1,
    });

    const rows = {};
    for (const t of teamDocs) {
      rows[t._id.toString()] = {
        team: { _id: t._id, name: t.name },
        played: 0,
        wins: 0,
        losses: 0,
        ties: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        points: 0,
      };
    }

    const completedGames = await Game.find({
      league: leagueId,
      status: "completed",
      isByeMatch: false,
      homeTeam: { $ne: null },
      awayTeam: { $ne: null },
    }).lean();

    for (const g of completedGames) {
      const homeId = g.homeTeam.toString();
      const awayId = g.awayTeam.toString();
      if (!rows[homeId] || !rows[awayId]) continue;

      const sh = Number(g.scoreHome) || 0;
      const sa = Number(g.scoreAway) || 0;

      rows[homeId].played += 1;
      rows[awayId].played += 1;
      rows[homeId].goalsFor += sh;
      rows[homeId].goalsAgainst += sa;
      rows[awayId].goalsFor += sa;
      rows[awayId].goalsAgainst += sh;

      if (sh > sa) {
        rows[homeId].wins += 1;
        rows[homeId].points += POINTS_PER_WIN;
        rows[awayId].losses += 1;
      } else if (sa > sh) {
        rows[awayId].wins += 1;
        rows[awayId].points += POINTS_PER_WIN;
        rows[homeId].losses += 1;
      } else {
        rows[homeId].ties += 1;
        rows[awayId].ties += 1;
        rows[homeId].points += POINTS_PER_TIE;
        rows[awayId].points += POINTS_PER_TIE;
      }
    }

    const standings = Object.values(rows)
      .map((row) => ({
        ...row,
        goalDifference: row.goalsFor - row.goalsAgainst,
      }))
      .sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        if (b.goalDifference !== a.goalDifference) {
          return b.goalDifference - a.goalDifference;
        }
        if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
        return (a.team.name || "").localeCompare(b.team.name || "", undefined, {
          sensitivity: "base",
        });
      })
      .map((row, index) => ({ rank: index + 1, ...row }));

    return res.status(200).json({
      success: true,
      league: { _id: league._id, name: league.name },
      pointsPerWin: POINTS_PER_WIN,
      pointsPerTie: POINTS_PER_TIE,
      standings,
    });
  } catch (error) {
    console.error("Get league standings error:", error);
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
      .populate("homeTeam", "name teamName coach players")
      .populate("awayTeam", "name teamName coach players");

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
      .populate("homeTeam", "name teamName coach players")
      .populate("awayTeam", "name teamName coach players")
      .populate("byeTeam", "name teamName coach players");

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
    await game.save();

    const updatedGame = await Game.findById(gameId)
      .populate("homeTeam", "name teamName coach players")
      .populate("awayTeam", "name teamName coach players")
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
    await game.save();

    const updatedGame = await Game.findById(gameId)
      .populate("homeTeam", "name teamName coach players")
      .populate("awayTeam", "name teamName coach players")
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
      .populate("homeTeam", "name teamName coach players")
      .populate("awayTeam", "name teamName coach players")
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
 * POST /api/games/:gameId/events
 * Log a goal event and increment player stats
 */
const addGameEvent = async (req, res) => {
  try {
    const { gameId } = req.params;
    const { isHome, scorerId, assistId } = req.body;

    if (!isValidObjectId(gameId)) {
      return res.status(400).json({ success: false, message: "Invalid game id." });
    }

    const game = await Game.findById(gameId).populate("homeTeam").populate("awayTeam");
    if (!game) {
      return res.status(404).json({ success: false, message: "Game not found." });
    }

    const team = isHome ? game.homeTeam : game.awayTeam;
    
    let scorerName = "Unknown";
    let assistName = null;

    const teamDoc = await Team.findById(team._id);
    
    if (scorerId) {
      const scorer = teamDoc.players.id(scorerId);
      if (scorer) {
        scorerName = scorer.name;
        scorer.goals = (scorer.goals || 0) + 1;
      }
    }

    if (assistId) {
      const assist = teamDoc.players.id(assistId);
      if (assist) {
        assistName = assist.name;
        assist.assists = (assist.assists || 0) + 1;
      }
    }

    if (scorerId || assistId) {
      await teamDoc.save();
    }

    if (isHome) {
      game.scoreHome += 1;
    } else {
      game.scoreAway += 1;
    }

    game.events.push({
      type: "goal",
      teamId: team._id,
      isHome,
      scorerId: scorerId || undefined,
      scorerName,
      assistId: assistId || undefined,
      assistName
    });

    await game.save();

    const updatedGame = await Game.findById(gameId)
      .populate("homeTeam", "name teamName coach players")
      .populate("awayTeam", "name teamName coach players")
      .populate("league", "name sportType");

    return res.status(200).json({
      success: true,
      message: "Goal logged successfully.",
      game: updatedGame,
    });
  } catch (error) {
    console.error("Add game event error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
    });
  }
};

/**
 * DELETE /api/games/:gameId/events/:eventId
 * Remove a goal event and decrement player stats
 */
const removeGameEvent = async (req, res) => {
  try {
    const { gameId, eventId } = req.params;

    if (!isValidObjectId(gameId) || !isValidObjectId(eventId)) {
      return res.status(400).json({ success: false, message: "Invalid IDs." });
    }

    const game = await Game.findById(gameId).populate("homeTeam").populate("awayTeam");
    if (!game) {
      return res.status(404).json({ success: false, message: "Game not found." });
    }

    const eventIndex = game.events.findIndex((e) => e._id && e._id.toString() === eventId);
    if (eventIndex === -1) {
      return res.status(404).json({ success: false, message: "Event not found." });
    }

    const event = game.events[eventIndex];
    const team = event.isHome ? game.homeTeam : game.awayTeam;
    
    // Decrement player stats
    const teamDoc = await Team.findById(team._id);
    
    if (event.scorerId) {
      const scorer = teamDoc.players.id(event.scorerId);
      if (scorer && scorer.goals > 0) scorer.goals -= 1;
    }

    if (event.assistId) {
      const assist = teamDoc.players.id(event.assistId);
      if (assist && assist.assists > 0) assist.assists -= 1;
    }

    if (event.scorerId || event.assistId) {
      await teamDoc.save();
    }

    // Decrement score
    if (event.isHome) {
      game.scoreHome = Math.max(0, game.scoreHome - 1);
    } else {
      game.scoreAway = Math.max(0, game.scoreAway - 1);
    }

    // Remove event
    game.events.splice(eventIndex, 1);
    await game.save();

    const updatedGame = await Game.findById(gameId)
      .populate("homeTeam", "name teamName coach players")
      .populate("awayTeam", "name teamName coach players")
      .populate("league", "name sportType");

    return res.status(200).json({
      success: true,
      message: "Goal successfully rescinded.",
      game: updatedGame,
    });
  } catch (error) {
    console.error("Remove game event error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
    });
  }
};



/**
 * GET /api/games/:gameId/events
 * Get event log for a specific game (sorted newest first)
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
      .populate("homeTeam", "name teamName coach players")
      .populate("awayTeam", "name teamName coach players")
      .populate("league", "name sportType");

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
      events: game.eventLog.sort(
        (a, b) => new Date(b.timestamp) - new Date(a.timestamp),
      ),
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
  getLeagueStandings,
  updateGameScore,
  updateGameDetails,
  clearSchedule,
  startLiveGame,
  endLiveGame,
  getLiveGames,
  addGameEvent,
  removeGameEvent,
  getGameEvents,
};

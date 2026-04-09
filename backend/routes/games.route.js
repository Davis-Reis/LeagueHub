/**
 * games.route.js
 *
 * Express router for game/schedule-related API endpoints.
 *
 * Routes:
 * GET    /api/games/leagues/:leagueId           - Get all games for a league
 * POST   /api/games/leagues/:leagueId/generate  - Generate round-robin schedule
 * GET    /api/games/leagues/:leagueId/upcoming  - Get upcoming games
 * GET    /api/games/leagues/:leagueId/standings/public - League table (no auth)
 * GET    /api/games/leagues/:leagueId/public - Games list for public preview (no auth)
 * DELETE /api/games/leagues/:leagueId           - Clear all games for a league
 * PUT    /api/games/:gameId/score               - Update game score
 */

const express = require("express");

const { verifyToken } = require("../middlewares/verifyToken");
const { requireVerified } = require("../middlewares/requireVerified");
const {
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
} = require("../controllers/games.controller");
const { verifyLeagueRole } = require("../middlewares/verifyLeagueRole");

const router = express.Router();

// Public league standings (no auth — for /leagues/:id preview and spectators)
router.get("/leagues/:leagueId/standings/public", getLeagueStandings);

// Public schedule listing for league preview page
router.get("/leagues/:leagueId/public", getGamesByLeagueId);

// Get all games for a league
router.get(
  "/leagues/:leagueId",
  verifyToken,
  requireVerified,
  getGamesByLeagueId,
);

// Generate round-robin schedule for a league
router.post(
  "/leagues/:leagueId/generate",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin"]),
  generateSchedule,
);

// Get upcoming games for a league
router.get(
  "/leagues/:leagueId/upcoming",
  verifyToken,
  requireVerified,
  getUpcomingGames,
);

// League standings (table)
router.get(
  "/leagues/:leagueId/standings",
  verifyToken,
  requireVerified,
  getLeagueStandings,
);

// Clear all games for a league
router.delete(
  "/leagues/:leagueId",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin"]),
  clearSchedule,
);

// Update game score
router.put(
  "/:gameId/score",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin"]),
  updateGameScore,
);

// Update game details
router.put(
  "/:gameId/details",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin"]),
  updateGameDetails,
);

// Start live game
router.put(
  "/:gameId/start",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin"]),
  startLiveGame,
);

// End live game
router.put(
  "/:gameId/end",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin"]),
  endLiveGame,
);

// Add an event to a Game (e.g. Goal Scorer)
router.post(
  "/:gameId/events",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin"]),
  addGameEvent,
);

// Remove an event from a Game
router.delete(
  "/:gameId/events/:eventId",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin"]),
  removeGameEvent,
);

// Get live games (public route for landing page)
router.get("/live", getLiveGames);

// Get game events
router.get("/:gameId/events", verifyToken, requireVerified, getGameEvents);

module.exports = router;

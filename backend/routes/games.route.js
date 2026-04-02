/**
 * games.route.js
 *
 * Express router for game/schedule-related API endpoints.
 *
 * Routes:
 * GET    /api/games/leagues/:leagueId           - Get all games for a league
 * POST   /api/games/leagues/:leagueId/generate  - Generate round-robin schedule
 * GET    /api/games/leagues/:leagueId/upcoming  - Get upcoming games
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
  updateGameScore,
  updateGameDetails,
  clearSchedule,
  startLiveGame,
  endLiveGame,
  getLiveGames,
  getGameEvents,
} = require("../controllers/games.controller");

const router = express.Router();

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
  generateSchedule,
);

// Get upcoming games for a league
router.get(
  "/leagues/:leagueId/upcoming",
  verifyToken,
  requireVerified,
  getUpcomingGames,
);

// Clear all games for a league
router.delete(
  "/leagues/:leagueId",
  verifyToken,
  requireVerified,
  clearSchedule,
);

// Update game score
router.put("/:gameId/score", verifyToken, requireVerified, updateGameScore);

// Update game details
router.put("/:gameId/details", verifyToken, requireVerified, updateGameDetails);

// Start live game
router.put("/:gameId/start", verifyToken, requireVerified, startLiveGame);

// End live game
router.put("/:gameId/end", verifyToken, requireVerified, endLiveGame);

// Get live games (public route for landing page)
router.get("/live", getLiveGames);

// Get game events
router.get("/:gameId/events", verifyToken, requireVerified, getGameEvents);

module.exports = router;

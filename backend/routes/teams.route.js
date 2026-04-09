/**
 * team.route.js
 *
 * Express router for team-related API endpoints.
 * All routes require authentication (verifyToken) and email verification (requireVerified).
 *
 * Routes:
 * POST   /league/:leagueId           - Create a new team (admin only)
 * GET    /league/:leagueId/public    - Public team list (spectators)
 * GET    /league/:leagueId           - Get all teams in a league
 * GET    /:teamId                    - Get a single team by ID
 * PUT    /:teamId                    - Update team info (name, coach)
 * DELETE /:teamId                    - Delete a team
 * POST   /:teamId/players            - Add a player to team roster
 * PUT    /:teamId/players/:playerId  - Update player information
 * DELETE /:teamId/players/:playerId  - Remove player from roster
 */

const express = require("express");

const { verifyToken } = require("../middlewares/verifyToken");
const { requireVerified } = require("../middlewares/requireVerified");
const { verifyLeagueRole } = require("../middlewares/verifyLeagueRole");
const { verifyTeamCoach } = require("../middlewares/verifyTeamCoach");

// Controller functions for team operations
const {
  addTeam,
  addPlayerToTeam,
  getLeagueTeams,
  getTeamById,
  updateTeam,
  deleteTeam,
  removePlayerFromTeam,
  updatePlayer,
  getMyTeams,
  leaveTeam,
  searchPlayers,
  recordPlayerGoal,
  reversePlayerGoal,
  recordPlayerPenalty,
  reversePlayerPenalty,
} = require("../controllers/teams.controller");

const router = express.Router();

// Search for players across teams/leagues
router.get("/search-players", verifyToken, requireVerified, searchPlayers);

//Add a new team to a league
router.post(
  "/league/:leagueId",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin"]),
  addTeam,
);

// Public roster listing for league preview / spectators
router.get("/league/:leagueId/public", getLeagueTeams);

//Get all teams for a league
router.get("/league/:leagueId", verifyToken, requireVerified, getLeagueTeams);

// Get all teams the logged-in user belongs to
router.get("/my-teams", verifyToken, requireVerified, getMyTeams);

//Get a single team by ID
router.get("/:teamId", verifyToken, requireVerified, getTeamById);

//Update a team
router.put(
  "/:teamId",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin"]),
  updateTeam,
);

//Delete a team
router.delete(
  "/:teamId",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin"]),
  deleteTeam,
);

//Add a player to a team roster
router.post(
  "/:teamId/players",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin", "coach"]),
  verifyTeamCoach,
  addPlayerToTeam,
);

//Update a player
router.put(
  "/:teamId/players/:playerId",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin", "coach"]),
  verifyTeamCoach,
  updatePlayer,
);

//Record a goal for a player
router.post(
  "/:teamId/players/:playerId/goal",
  verifyToken,
  requireVerified,
  recordPlayerGoal
);

//Reverse a goal for a player
router.post(
  "/:teamId/players/:playerId/reverse-goal",
  verifyToken,
  requireVerified,
  reversePlayerGoal
);

//Record a penalty for a player
router.post(
  "/:teamId/players/:playerId/penalty",
  verifyToken,
  requireVerified,
  recordPlayerPenalty
);

//Reverse a penalty for a player
router.post(
  "/:teamId/players/:playerId/reverse-penalty",
  verifyToken,
  requireVerified,
  reversePlayerPenalty
);

//Remove a player from a team
router.delete(
  "/:teamId/players/:playerId",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin", "coach"]),
  verifyTeamCoach,
  removePlayerFromTeam,
);

router.delete("/:teamId/leave", verifyToken, requireVerified, leaveTeam);

module.exports = router;

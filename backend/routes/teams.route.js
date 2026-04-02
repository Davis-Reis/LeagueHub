/**
 * team.route.js
 * 
 * Express router for team-related API endpoints.
 * All routes require authentication (verifyToken) and email verification (requireVerified).
 * 
 * Routes:
 * POST   /league/:leagueId           - Create a new team (admin only)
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
  recordPlayerGoal,
  reversePlayerGoal,
  recordPlayerPenalty,
  reversePlayerPenalty,
} = require("../controllers/teams.controller");

const router = express.Router();


//Add a new team to a league
router.post(
  "/league/:leagueId",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin"]),
  addTeam
);

//Get all teams for a league
router.get(
  "/league/:leagueId",
  verifyToken,
  requireVerified,
  getLeagueTeams
);

//Get a single team by ID
router.get(
  "/:teamId",
  verifyToken,
  requireVerified,
  getTeamById
);

//Update a team
router.put(
  "/:teamId",
  verifyToken,
  requireVerified,
  updateTeam
);

//Delete a team
router.delete(
  "/:teamId",
  verifyToken,
  requireVerified,
  deleteTeam
);

//Add a player to a team roster
router.post(
  "/:teamId/players",
  verifyToken,
  requireVerified,
  addPlayerToTeam
);

//Update a player
router.put(
  "/:teamId/players/:playerId",
  verifyToken,
  requireVerified,
  updatePlayer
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
  removePlayerFromTeam
);

module.exports = router;
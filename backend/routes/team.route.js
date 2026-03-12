const express = require("express");

const { verifyToken } = require("../middlewares/verifyToken");
const { requireVerified } = require("../middlewares/requireVerified");
const { verifyLeagueRole } = require("../middlewares/verifyLeagueRole");

// controller functions
const {
  addTeam,
  addPlayerToTeam,
  getLeagueTeams,
} = require("../controllers/team.controller");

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

//Add a player to a team roster
router.post(
  "/:teamId/players",
  verifyToken,
  requireVerified,
  addPlayerToTeam
);

module.exports = router;
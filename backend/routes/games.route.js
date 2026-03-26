const express = require("express");

const { verifyToken } = require("../middlewares/verifyToken");
const { requireVerified } = require("../middlewares/requireVerified");
const { verifyLeagueRole } = require("../middlewares/verifyLeagueRole");
const { getGamesByLeagueId } = require("../controllers/games.controller");

const router = express.Router();

router.get("/leagues/:leagueId", verifyToken, requireVerified, getGamesByLeagueId);

module.exports = router;

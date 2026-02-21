const express = require("express");
const { verifyToken } = require("../middlewares/verifyToken");
const { createLeague, addTeams } = require("../controllers/league.controller");
const { verifyLeagueRole } = require("../middlewares/verifyLeagueRole");

const router = express.Router();

router.get("/", (req, res) => {
  res.send("league");
});

router.post("/", verifyToken, createLeague);

module.exports = router;

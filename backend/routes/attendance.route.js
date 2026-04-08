const express = require("express");
const { verifyToken } = require("../middlewares/verifyToken");
const { requireVerified } = require("../middlewares/requireVerified");
const { verifyLeagueRole } = require("../middlewares/verifyLeagueRole");

const {
  saveAttendance,
  getGameAttendance,
  getPlayerAttendance,
} = require("../controllers/attendance.controller");

const router = express.Router();

router.put(
  "/games/:gameId",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin", "coach"]),
  saveAttendance,
);

router.get(
  "/games/:gameId",
  verifyToken,
  requireVerified,
  getGameAttendance,
);

router.get(
  "/teams/:teamId/players/:playerId",
  verifyToken,
  requireVerified,
  getPlayerAttendance,
);

module.exports = router;

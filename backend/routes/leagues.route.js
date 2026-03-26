const express = require("express");
const { verifyToken } = require("../middlewares/verifyToken");
const {
  createLeague,
  getAllLeagues,
  getAdminLeagues,
  getLeagueById,
  updateLeague,
  deleteLeague,
  restoreLeague,
  generateLeagueSchedule,
} = require("../controllers/leagues.controller");
const { verifyLeagueRole } = require("../middlewares/verifyLeagueRole");
const { requireVerified } = require("../middlewares/requireVerified");

const router = express.Router();

router.post("/", verifyToken, requireVerified, createLeague);
router.get("/", getAllLeagues);
router.get("/admin/:userId", getAdminLeagues);
router.get("/:leagueId", getLeagueById);
router.patch(
  "/:leagueId",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin"]),
  updateLeague,
);

router.delete(
  "/:leagueId",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin"]),
  deleteLeague,
);

router.patch(
  "/:leagueId/restore",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin"]),
  restoreLeague,
);

router.post(
  "/:leagueId/generate-schedule",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin"]),
  generateLeagueSchedule,
);

module.exports = router;

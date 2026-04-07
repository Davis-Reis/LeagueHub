const express = require("express");
const { verifyToken } = require("../middlewares/verifyToken");
const { requireVerified } = require("../middlewares/requireVerified");
const { verifyLeagueRole } = require("../middlewares/verifyLeagueRole");

const {
  createAnnouncement,
  getTeamAnnouncements,
  deleteAnnouncement,
} = require("../controllers/announcements.controller");

const router = express.Router();

router.post(
  "/teams/:teamId",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin", "coach"]),
  createAnnouncement,
);

router.get(
  "/teams/:teamId",
  verifyToken,
  requireVerified,
  getTeamAnnouncements,
);

router.delete(
  "/:announcementId",
  verifyToken,
  requireVerified,
  deleteAnnouncement,
);

module.exports = router;

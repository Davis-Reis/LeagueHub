const express = require("express");
const { verifyToken } = require("../middlewares/verifyToken");
const { requireVerified } = require("../middlewares/requireVerified");
const { verifyLeagueRole } = require("../middlewares/verifyLeagueRole");
const { verifyTeamCoach } = require("../middlewares/verifyTeamCoach");

const {
  getAnnouncements,
  createAnnouncement,
  getClubAnnouncements,
  createTeamAnnouncement,
  getTeamAnnouncements,
  deleteAnnouncement,
} = require("../controllers/announcements.controller");

const router = express.Router();

// LEAGUE & GLOBAL ANNOUNCEMENTS
router.get("/my-club", verifyToken, getClubAnnouncements);
router.get("/", verifyToken, getAnnouncements);
router.post("/", verifyToken, createAnnouncement);

// TEAM ANNOUNCEMENTS
router.post(
  "/teams/:teamId",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin", "coach"]),
  verifyTeamCoach,
  createTeamAnnouncement
);

router.get(
  "/teams/:teamId",
  verifyToken,
  requireVerified,
  getTeamAnnouncements
);

router.delete(
  "/:announcementId",
  verifyToken,
  requireVerified,
  deleteAnnouncement
);

module.exports = router;

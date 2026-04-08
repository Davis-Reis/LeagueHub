const express = require("express");
const {
  createInvite,
  acceptInvite,
  validateInvite,
} = require("../controllers/leagueInvite.controller");

const { verifyToken } = require("../middlewares/verifyToken");
const { requireVerified } = require("../middlewares/requireVerified");
const { verifyLeagueRole } = require("../middlewares/verifyLeagueRole");

const router = express.Router();

// create invite (admin only)
router.post(
  "/leagues/:leagueId/invites",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin"]),
  createInvite,
);

// validate invite
router.get("/invites/validate", validateInvite);

// accept invite
router.post("/invites/accept", verifyToken, requireVerified, acceptInvite);

module.exports = router;

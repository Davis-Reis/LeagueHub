const Team = require("../models/teams.model");

const verifyTeamCoach = async (req, res, next) => {
  try {
    if (req.membership?.role === "admin") {
      return next();
    }

    if (req.membership?.role !== "coach") {
      return res.status(403).json({
        success: false,
        message: "Forbidden",
      });
    }

    const { teamId } = req.params;
    if (!teamId) {
      return res.status(400).json({
        success: false,
        message: "Team ID is required",
      });
    }

    const team = await Team.findById(teamId).select("coachUserId");
    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    if (!team.coachUserId || team.coachUserId.toString() !== req.userId) {
      return res.status(403).json({
        success: false,
        message: "You are not the assigned coach for this team",
      });
    }

    next();
  } catch (error) {
    console.error("verifyTeamCoach error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while verifying team access",
    });
  }
};

module.exports = { verifyTeamCoach };

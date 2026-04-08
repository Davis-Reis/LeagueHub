const { isValidObjectId } = require("mongoose");
const Attendance = require("../models/attendance.model");
const Game = require("../models/games.model");
const Team = require("../models/teams.model");

const saveAttendance = async (req, res) => {
  try {
    const { gameId } = req.params;
    const { teamId, records } = req.body;

    if (!isValidObjectId(gameId) || !isValidObjectId(teamId)) {
      return res.status(400).json({ success: false, message: "Invalid ids." });
    }

    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ success: false, message: "Records array is required." });
    }

    const game = await Game.findById(gameId);
    if (!game) {
      return res.status(404).json({ success: false, message: "Game not found." });
    }

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ success: false, message: "Team not found." });
    }

    if (team.league.toString() !== game.league.toString()) {
      return res.status(400).json({
        success: false,
        message: "Team does not belong to this game's league.",
      });
    }

    // Admins can manage any team; coaches can only manage their assigned team.
    if (
      req.membership?.role === "coach" &&
      (!team.coachUserId || team.coachUserId.toString() !== req.userId)
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not the assigned coach for this team.",
      });
    }

    const ops = records.map((r) => ({
      updateOne: {
        filter: { game: gameId, team: teamId, player: r.playerId },
        update: {
          $set: {
            status: r.status,
            playerName: r.playerName,
            jerseyNumber: r.jerseyNumber ?? null,
            league: game.league,
            recordedBy: req.userId,
          },
        },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(ops);

    const saved = await Attendance.find({ game: gameId, team: teamId }).sort({
      playerName: 1,
    });

    return res.status(200).json({
      success: true,
      message: "Attendance saved.",
      attendance: saved,
    });
  } catch (error) {
    console.error("Save attendance error:", error);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

const getGameAttendance = async (req, res) => {
  try {
    const { gameId } = req.params;
    const { teamId } = req.query;

    if (!isValidObjectId(gameId)) {
      return res.status(400).json({ success: false, message: "Invalid game id." });
    }

    const filter = { game: gameId };
    if (teamId && isValidObjectId(teamId)) {
      filter.team = teamId;
    }

    const attendance = await Attendance.find(filter).sort({ playerName: 1 });

    const counts = { present: 0, absent: 0, unknown: 0 };
    attendance.forEach((a) => {
      counts[a.status] = (counts[a.status] || 0) + 1;
    });

    return res.status(200).json({
      success: true,
      attendance,
      counts,
    });
  } catch (error) {
    console.error("Get game attendance error:", error);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

const getPlayerAttendance = async (req, res) => {
  try {
    const { teamId, playerId } = req.params;
    const { from, to } = req.query;

    if (!isValidObjectId(teamId)) {
      return res.status(400).json({ success: false, message: "Invalid team id." });
    }

    const filter = { team: teamId, player: playerId };

    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to) filter.createdAt.$lte = new Date(to);
    }

    const records = await Attendance.find(filter)
      .populate("game", "gameDate gameTime week round")
      .sort({ createdAt: -1 });

    const total = records.length;
    const attended = records.filter((r) => r.status === "present").length;

    return res.status(200).json({
      success: true,
      records,
      summary: { total, attended, absent: total - attended, rate: total > 0 ? Math.round((attended / total) * 100) : 0 },
    });
  } catch (error) {
    console.error("Get player attendance error:", error);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

module.exports = {
  saveAttendance,
  getGameAttendance,
  getPlayerAttendance,
};

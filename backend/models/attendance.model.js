const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    game: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Game",
      required: true,
    },

    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },

    league: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "League",
      required: true,
    },

    player: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    playerName: {
      type: String,
      required: true,
    },

    jerseyNumber: {
      type: Number,
      default: null,
    },

    status: {
      type: String,
      enum: ["present", "absent", "unknown"],
      default: "unknown",
    },

    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

attendanceSchema.index({ game: 1, team: 1, player: 1 }, { unique: true });
attendanceSchema.index({ team: 1, player: 1, createdAt: -1 });

module.exports = mongoose.model("Attendance", attendanceSchema);

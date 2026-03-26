const mongoose = require("mongoose");

const gameSchema = new mongoose.Schema(
  {
    league: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "League",
      required: true,
    },

    homeTeam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      default: null,
    },

    awayTeam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      default: null,
    },

    byeTeam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      default: null,
    },

    isByeMatch: {
      type: Boolean,
      default: false,
    },

    week: {
      type: Number,
      required: true,
    },

    gameDate: {
      type: Date,
    },

    location: {
      type: String,
    },

    scoreHome: {
      type: Number,
      default: 0,
    },

    scoreAway: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ["scheduled", "completed", "cancelled"],
      default: "scheduled",
    },
  },
  { timestamps: true },
);

gameSchema.index(
  { league: 1, week: 1, homeTeam: 1, awayTeam: 1, byeTeam: 1 },
  { unique: true, sparse: true },
);

module.exports = mongoose.model("Game", gameSchema);

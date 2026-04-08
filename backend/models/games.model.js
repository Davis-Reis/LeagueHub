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

    round: {
      type: Number,
      required: true,
    },

    gameDate: {
      type: Date,
      default: "",
    },

    gameTime: {
      type: String,
      default: "",
    },

    location: {
      type: String,
      default: "",
    },

    scoreHome: {
      type: Number,
      default: 0,
    },

    scoreAway: {
      type: Number,
      default: 0,
    },

    events: [
      {
        type: { type: String, enum: ["goal"], default: "goal" },
        teamId: { type: mongoose.Schema.Types.ObjectId, ref: "Team" },
        isHome: { type: Boolean, required: true },
        scorerId: { type: mongoose.Schema.Types.ObjectId },
        scorerName: { type: String },
        assistId: { type: mongoose.Schema.Types.ObjectId, default: null },
        assistName: { type: String, default: null },
        timestamp: { type: Date, default: Date.now }
      }
    ],

    status: {
      type: String,
      enum: ["scheduled", "live", "completed", "cancelled"],
      default: "scheduled",
    },
  },
  { timestamps: true },
);

gameSchema.index(
  { league: 1, week: 1, round: 1, homeTeam: 1, awayTeam: 1, byeTeam: 1 },
  { unique: true, sparse: true },
);

module.exports = mongoose.model("Game", gameSchema);

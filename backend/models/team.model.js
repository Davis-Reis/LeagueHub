const mongoose = require("mongoose");

//Schema for individual players inside a team roster
const playerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    jerseyNumber: {
      type: Number,
      required: true,
    },
    contactInfo: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: true } //MongoDB generates ids for players
);

//Schema representing a team within a league
const teamSchema = new mongoose.Schema(
  {
    league: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "League",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    players: {
      type: [playerSchema],
      default: [],
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    //Allows archiving of teams
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Prevent duplicate team names inside the same league
teamSchema.index({ league: 1, name: 1 }, { unique: true });

module.exports = mongoose.model("Team", teamSchema);
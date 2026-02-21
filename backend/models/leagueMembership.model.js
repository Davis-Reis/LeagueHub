const mongoose = require("mongoose");

const leagueMembershipSchema = new mongoose.Schema(
  {
    league: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "League",
      required: true,
      index: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    role: {
      type: String,
      enum: ["admin", "coach", "player", "referee"],
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: ["active", "invited", "suspended"],
      default: "active",
      index: true,
    },
  },
  { timestamps: true },
);

leagueMembershipSchema.index({ league: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("LeagueMembership", leagueMembershipSchema);

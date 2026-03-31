const mongoose = require("mongoose");

const leagueSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    sportType: {
      type: String,
      required: true,
      trim: true,
    },

    seasonStart: { type: Date, required: true },
    seasonEnd: { type: Date, required: true },

    maxTeamCount: { type: Number, required: true },
    currentTeamCount: { type: Number, default: 0 },

    defaultGameDurationMinutes: { type: Number, default: 60 },
    defaultStartTime: { type: String, default: "" },
    defaultEndTime: { type: String, default: "" },
    defaultLocation: { type: String, default: "" },

    isPublished: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

leagueSchema.index({ name: 1, seasonStart: 1 });

module.exports = mongoose.model("League", leagueSchema);

const mongoose = require("mongoose");

const announcementSchema = new mongoose.Schema(
  {
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true,
      index: true,
    },

    league: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "League",
      required: true,
      index: true,
    },

    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      trim: true,
      default: "",
    },

    body: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true },
);

announcementSchema.index({ team: 1, createdAt: -1 });

module.exports = mongoose.model("TeamAnnouncement", announcementSchema, "team_announcements");

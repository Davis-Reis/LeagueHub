const { isValidObjectId } = require("mongoose");
const Announcement = require("../models/announcement.model");
const Team = require("../models/teams.model");

const createAnnouncement = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { title, body } = req.body;

    if (!isValidObjectId(teamId)) {
      return res.status(400).json({ success: false, message: "Invalid team id." });
    }

    if (!body || !body.trim()) {
      return res.status(400).json({ success: false, message: "Announcement body is required." });
    }

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ success: false, message: "Team not found." });
    }

    const announcement = await Announcement.create({
      team: teamId,
      league: team.league,
      author: req.userId,
      title: title?.trim() || "",
      body: body.trim(),
    });

    const populated = await Announcement.findById(announcement._id).populate(
      "author",
      "name email",
    );

    return res.status(201).json({
      success: true,
      message: "Announcement posted.",
      announcement: populated,
    });
  } catch (error) {
    console.error("Create announcement error:", error);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

const getTeamAnnouncements = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { limit = 20, offset = 0 } = req.query;

    if (!isValidObjectId(teamId)) {
      return res.status(400).json({ success: false, message: "Invalid team id." });
    }

    const announcements = await Announcement.find({ team: teamId })
      .populate("author", "name email")
      .sort({ createdAt: -1 })
      .skip(parseInt(offset))
      .limit(parseInt(limit));

    const total = await Announcement.countDocuments({ team: teamId });

    return res.status(200).json({
      success: true,
      announcements,
      total,
    });
  } catch (error) {
    console.error("Get announcements error:", error);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

const deleteAnnouncement = async (req, res) => {
  try {
    const { announcementId } = req.params;

    if (!isValidObjectId(announcementId)) {
      return res.status(400).json({ success: false, message: "Invalid announcement id." });
    }

    const announcement = await Announcement.findById(announcementId);
    if (!announcement) {
      return res.status(404).json({ success: false, message: "Announcement not found." });
    }

    await Announcement.findByIdAndDelete(announcementId);

    return res.status(200).json({
      success: true,
      message: "Announcement deleted.",
    });
  } catch (error) {
    console.error("Delete announcement error:", error);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

module.exports = {
  createAnnouncement,
  getTeamAnnouncements,
  deleteAnnouncement,
};

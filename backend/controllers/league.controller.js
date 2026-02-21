const mongoose = require("mongoose");
const League = require("../models/league.model");
const LeagueMembership = require("../models/leagueMembership.model");
const Team = require("../models/team.model");

const createLeague = async (req, res) => {
  const { name, sportType, seasonStart, seasonEnd, maxTeamCount } = req.body;

  if (!name || !sportType || !seasonStart || !seasonEnd || !maxTeamCount) {
    return res.status(400).json({
      success: false,
      message: "Missing required fields. Please try again.",
    });
  }

  try {
    const league = new League({
      name: name.trim(),
      sportType: sportType.trim(),
      seasonStart: new Date(seasonStart),
      seasonEnd: new Date(seasonEnd),
      maxTeamCount,
      createdBy: req.userId,
    });

    const leagueMembership = new LeagueMembership({
      league: league._id,
      user: req.userId,
      role: "admin",
      status: "active",
    });

    await league.save();
    await leagueMembership.save();

    return res
      .status(201)
      .json({ success: true, message: "League successfully created!", league });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

module.exports = { createLeague };

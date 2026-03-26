const mongoose = require("mongoose");
const League = require("../models/leagues.model");
const LeagueMembership = require("../models/leagueMembership.model");
const Teams = require("../models/teams.model");
const Games = require("../models/games.model");
const {
  generateRoundRobinSchedule,
} = require("../helpers/generateRoundRobinSchedule");

// small helpers
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const toValidDate = (value) => {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

const createLeague = async (req, res) => {
  const { name, sportType, seasonStart, seasonEnd, maxTeamCount } = req.body;

  // required field checks (avoid treating 0 as "missing")
  if (
    !name ||
    !sportType ||
    !seasonStart ||
    !seasonEnd ||
    maxTeamCount == null
  ) {
    return res.status(400).json({
      success: false,
      message: "Missing required fields. Please try again.",
    });
  }

  // basic value validation
  const maxTeamsNum = Number(maxTeamCount);
  if (!Number.isInteger(maxTeamsNum) || maxTeamsNum <= 0) {
    return res.status(400).json({
      success: false,
      message: "Maximum team number cannot be negative",
    });
  }

  const start = toValidDate(seasonStart);
  const end = toValidDate(seasonEnd);
  if (!start || !end) {
    return res.status(400).json({
      success: false,
      message: "Season Start and Season End must be valid dates.",
    });
  }
  if (start >= end) {
    return res.status(400).json({
      success: false,
      message: "Season Start must be before Season End.",
    });
  }

  try {
    // Optional but recommended: make create + membership atomic if possible
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const league = await League.create(
        [
          {
            name: name.trim(),
            sportType: sportType.trim(),
            seasonStart: start,
            seasonEnd: end,
            maxTeamCount: maxTeamsNum,
            createdBy: req.userId,
          },
        ],
        { session },
      );

      await LeagueMembership.create(
        [
          {
            league: league[0]._id,
            user: req.userId,
            role: "admin",
            status: "active",
          },
        ],
        { session },
      );

      await session.commitTransaction();
      session.endSession();

      return res.status(201).json({
        success: true,
        message: "League successfully created!✅",
        league: league[0],
      });
    } catch (err) {
      await session.abortTransaction();
      session.endSession();
      throw err;
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

const getAllLeagues = async (req, res) => {
  try {
    const { sportType, isActive, isPublished } = req.query;

    const filter = { isActive: true };
    if (sportType) filter.sportType = sportType;
    if (isActive !== undefined) filter.isActive = isActive === "true";
    if (isPublished !== undefined) filter.isPublished = isPublished === "true";

    const leagues = await League.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({ success: true, leagues });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

// Get all leagues made by specific admin
const getAdminLeagues = async (req, res) => {
  const { userId } = req.params;
  if (!isValidObjectId(userId)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid user id." });
  }
  try {
    const { sportType, isActive, isPublished } = req.query;

    const filter = { createdBy: userId, isActive: true };
    if (sportType) filter.sportType = sportType;
    if (isActive !== undefined) filter.isActive = isActive === "true";
    if (isPublished !== undefined) filter.isPublished = isPublished === "true";

    const leagues = await League.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({ success: true, leagues });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

const getLeagueById = async (req, res) => {
  const leagueId = req.params.leagueId;

  if (!isValidObjectId(leagueId)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid league id." });
  }

  try {
    const league = await League.findById(leagueId);

    if (!league) {
      return res
        .status(404)
        .json({ success: false, message: "League not found." });
    }

    return res.status(200).json({ success: true, league });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

const updateLeague = async (req, res) => {
  const { leagueId } = req.params;

  if (!isValidObjectId(leagueId)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid league id." });
  }

  const allowed = [
    "name",
    "sportType",
    "seasonStart",
    "seasonEnd",
    "maxTeamCount",
    "isPublished",
    "isActive",
  ];

  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }

  // normalize & validate
  if (updates.name) updates.name = String(updates.name).trim();
  if (updates.sportType) updates.sportType = String(updates.sportType).trim();

  if (updates.maxTeamCount !== undefined) {
    const n = Number(updates.maxTeamCount);
    if (!Number.isInteger(n) || n <= 0) {
      return res.status(400).json({
        success: false,
        message: "Maximum team number cannot be negative",
      });
    }
    updates.maxTeamCount = n;
  }

  if (updates.seasonStart) {
    const d = toValidDate(updates.seasonStart);
    if (!d) {
      return res.status(400).json({
        success: false,
        message: "seasonStart must be a valid date.",
      });
    }
    updates.seasonStart = d;
  }

  if (updates.seasonEnd) {
    const d = toValidDate(updates.seasonEnd);
    if (!d) {
      return res.status(400).json({
        success: false,
        message: "seasonEnd must be a valid date.",
      });
    }
    updates.seasonEnd = d;
  }

  // if both provided, enforce ordering
  if (
    updates.seasonStart &&
    updates.seasonEnd &&
    updates.seasonStart >= updates.seasonEnd
  ) {
    return res.status(400).json({
      success: false,
      message: "Season Start must be before Season End.",
    });
  }

  try {
    const league = await League.findByIdAndUpdate(leagueId, updates, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!league) {
      return res
        .status(404)
        .json({ success: false, message: "League not found." });
    }

    return res
      .status(200)
      .json({ success: true, message: "League updated.", league });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

const deleteLeague = async (req, res) => {
  const { leagueId } = req.params;

  if (!isValidObjectId(leagueId)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid league id." });
  }

  try {
    const league = await League.findByIdAndUpdate(
      leagueId,
      { $set: { isActive: false } },
      { returnDocument: "after", runValidators: true },
    );

    if (!league) {
      return res
        .status(404)
        .json({ success: false, message: "League not found." });
    }

    return res.status(200).json({
      success: true,
      message: "League archived successfully.",
      league,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

const restoreLeague = async (req, res) => {
  const { leagueId } = req.params;

  if (!isValidObjectId(leagueId)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid league id." });
  }

  try {
    const league = await League.findByIdAndUpdate(
      leagueId,
      { $set: { isActive: true } },
      { returnDocument: "after", runValidators: true },
    );

    if (!league) {
      return res
        .status(404)
        .json({ success: false, message: "League not found." });
    }

    return res.status(200).json({
      success: true,
      message: "League restored successfully.",
      league,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

const generateLeagueSchedule = async (req, res) => {
  try {
    const { leagueId } = req.params;

    const league = await League.findById(leagueId);

    if (!league) {
      return res.status(404).json({ message: "League not found." });
    }

    const teams = await Teams.find({ league: leagueId, isActive: true });

    if (teams.length < 2) {
      return res.status(400).json({
        message: "Need at least 2 teams to generate a schedule",
      });
    }

    const existingGames = await Games.find({ league: leagueId });

    if (existingGames.length > 0) {
      return res.status(400).json({
        message: "Schedule already exists for this league.",
      });
    }

    const rounds = generateRoundRobinSchedule(teams);

    const gamesToInsert = [];
    const schedulePreview = [];

    rounds.forEach((round, roundIndex) => {
      const weekMatches = [];

      round.forEach((match) => {
        const homeName =
          match.homeTeam?.name || match.homeTeam?.teamName || "Unknown Team";
        const awayName =
          match.awayTeam?.name || match.awayTeam?.teamName || "Unknown Team";

        if (match.isByeMatch) {
          const actualTeam = match.homeTeam?.isBye
            ? match.awayTeam
            : match.homeTeam;

          const actualTeamName =
            actualTeam?.name || actualTeam?.teamName || "Unknown Team";

          // save bye week to DB too
          gamesToInsert.push({
            league: leagueId,
            week: roundIndex + 1,
            isByeMatch: true,
            byeTeam: actualTeam._id,
            homeTeam: null,
            awayTeam: null,
            status: "scheduled",
          });

          // preview
          weekMatches.push(`${actualTeamName} - BYE`);
          return;
        }

        gamesToInsert.push({
          league: leagueId,
          homeTeam: match.homeTeam._id,
          awayTeam: match.awayTeam._id,
          week: roundIndex + 1,
          isByeMatch: false,
          byeTeam: null,
          status: "scheduled",
        });

        weekMatches.push(`${homeName} vs ${awayName}`);
      });

      schedulePreview.push({
        week: roundIndex + 1,
        matches: weekMatches,
      });
    });

    const createdGames = await Games.insertMany(gamesToInsert);

    return res.status(201).json({
      message: "Schedule generated successfully",
      totalGames: createdGames.length,
      schedulePreview,
    });
  } catch (error) {
    console.error("Generate schedule error:", error);
    return res.status(500).json({ message: "Server error! Please try again." });
  }
};

module.exports = {
  createLeague,
  getAllLeagues,
  getAdminLeagues,
  getLeagueById,
  updateLeague,
  deleteLeague,
  restoreLeague,
  generateLeagueSchedule,
};

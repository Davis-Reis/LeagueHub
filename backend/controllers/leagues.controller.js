const mongoose = require("mongoose");
const League = require("../models/leagues.model");
const LeagueMembership = require("../models/leagueMembership.model");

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
  if (start > end) {
    return res.status(400).json({
      success: false,
      message: "Season Start must be on or before Season End.",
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

const getMyLeagues = async (req, res) => {
  try {
    const userId = req.userId;
    const { role } = req.query;

    const memberFilter = { user: userId, status: "active" };
    if (role) memberFilter.role = role;

    const memberships = await LeagueMembership.find(memberFilter).populate({
      path: "league",
      match: { isActive: true },
    });

    const leagues = memberships
      .filter((m) => m.league)
      .map((m) => ({ ...m.league.toObject(), memberRole: m.role }));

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
    const [league, membership] = await Promise.all([
      League.findById(leagueId),
      LeagueMembership.findOne({
        league: leagueId,
        user: req.userId,
        status: "active",
      }).select("role status"),
    ]);

    if (!league) {
      return res
        .status(404)
        .json({ success: false, message: "League not found." });
    }

    return res.status(200).json({
      success: true,
      league: {
        ...league.toObject(),
        currentUserMembership: membership
          ? {
              role: membership.role,
              status: membership.status,
            }
          : null,
      },
    });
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
    updates.seasonStart > updates.seasonEnd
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

const getLeagueCoaches = async (req, res) => {
  const { leagueId } = req.params;
  if (!isValidObjectId(leagueId)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid league id." });
  }

  try {
    const coaches = await LeagueMembership.find({
      league: leagueId,
      role: "coach",
      status: "active",
    }).populate("user", "firstName lastName email _id");

    const result = coaches
      .filter((m) => m.user)
      .map((m) => ({
        _id: m.user._id,
        firstName: m.user.firstName,
        lastName: m.user.lastName,
        email: m.user.email,
        membershipId: m._id,
      }));

    return res.status(200).json({ success: true, coaches: result });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

module.exports = {
  createLeague,
  getAllLeagues,
  getAdminLeagues,
  getMyLeagues,
  getLeagueById,
  updateLeague,
  deleteLeague,
  restoreLeague,
  getLeagueCoaches,
};

/**
 * team.controller.js
 *
 * Controller for team-related API endpoints.
 * Handles CRUD operations for teams and player management:
 * - addTeam: Create a new team in a league
 * - getLeagueTeams: Fetch all teams for a league
 * - getTeamById: Fetch a single team by ID
 * - updateTeam: Update team name or coach
 * - deleteTeam: Soft delete a team
 * - addPlayerToTeam: Add a player to the roster
 * - updatePlayer: Update player information
 * - removePlayerFromTeam: Remove a player from the roster
 */

const mongoose = require("mongoose");
const Team = require("../models/teams.model");
const League = require("../models/leagues.model");
const LeagueMembership = require("../models/leagueMembership.model");

/**
 * Helper function to validate MongoDB ObjectIds
 * Prevents invalid ID errors when querying the database
 * @param {string} id - The ID string to validate
 * @returns {boolean} True if valid ObjectId format
 */
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * POST /api/teams/league/:leagueId
 * Create a new team in a league
 *
 * Required: name in request body
 * Validates: league exists, max team count not exceeded, unique team name
 */
const addTeam = async (req, res) => {
  const { leagueId } = req.params;
  const { name } = req.body;

  // Validate the league ID format before querying database
  if (!isValidObjectId(leagueId)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid league id." });
  }

  // Ensure team name is provided and not empty
  if (!name || !name.trim()) {
    return res
      .status(400)
      .json({ success: false, message: "Team name is required." });
  }

  try {
    // Find the parent league
    const league = await League.findById(leagueId);

    if (!league) {
      return res
        .status(404)
        .json({ success: false, message: "League not found." });
    }

    // Check if league has reached its team limit
    if (league.currentTeamCount >= league.maxTeamCount) {
      return res.status(400).json({
        success: false,
        message: "Maximum number of teams already reached.",
      });
    }

    // Check for duplicate team names within the same league
    // Only check active teams (isActive: true)
    const existingTeam = await Team.findOne({
      league: leagueId,
      name: name.trim(),
      isActive: true,
    });

    if (existingTeam) {
      return res.status(400).json({
        success: false,
        message: "A team with this name already exists in the league.",
      });
    }

    // Create the new team
    // req.userId comes from the verifyToken middleware
    const team = await Team.create({
      league: leagueId,
      name: name.trim(),
      createdBy: req.userId,
    });

    // Increment the league's team count
    league.currentTeamCount += 1;
    await league.save();

    return res.status(201).json({
      success: true,
      message: "Team added successfully.",
      team,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

/**
 * POST /api/teams/:teamId/players
 * Add a new player to a team's roster
 *
 * Required: name, jerseyNumber in request body
 * Optional: contactInfo in request body
 * Validates: team exists, jersey number is unique within team
 */
const addPlayerToTeam = async (req, res) => {
  const { teamId } = req.params;
  const { name, jerseyNumber, email, phone, position } = req.body;

  // Validate the team ID format
  if (!isValidObjectId(teamId)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid team id." });
  }

  // Validate required fields
  if (!name || !name.trim() || jerseyNumber == null) {
    return res.status(400).json({
      success: false,
      message: "Player name and jersey number are required.",
    });
  }

  // Convert jersey number to integer for validation
  const jerseyNum = Number(jerseyNumber);

  // Validate jersey number is a positive integer
  if (!Number.isInteger(jerseyNum) || jerseyNum <= 0) {
    return res.status(400).json({
      success: false,
      message: "Jersey number must be a positive integer.",
    });
  }

  try {
    // Find the team and check it's active
    const team = await Team.findById(teamId);

    if (!team || !team.isActive) {
      return res
        .status(404)
        .json({ success: false, message: "Team not found." });
    }

    // Check if jersey number is already taken by another player on this team
    const jerseyTaken = team.players.some(
      (player) => player.jerseyNumber === jerseyNum,
    );

    if (jerseyTaken) {
      return res.status(400).json({
        success: false,
        message: "That jersey number is already taken on this team.",
      });
    }

    const normalizedEmail = email ? email.trim().toLowerCase() : "";
    const trimmedPhone = phone ? phone.trim() : "";

    // Add the new player to the players array (embedded document)
    team.players.push({
      name: name.trim(),
      jerseyNumber: jerseyNum,
      email: normalizedEmail,
      phone: trimmedPhone,
      position: position ? position.trim() : "Unassigned",
      inviteStatus: normalizedEmail ? "ready" : "none",
      leagueInvite: null,
      linkedUser: null,
    });

    // Save the team with the new player
    await team.save();

    return res.status(201).json({
      success: true,
      message: "Player added successfully.",
      team, // Return updated team with all players
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

/**
 * GET /api/teams/league/:leagueId
 * Fetch all active teams for a specific league
 *
 * Returns teams sorted by creation date (oldest first)
 */
const getLeagueTeams = async (req, res) => {
  const { leagueId } = req.params;

  if (!isValidObjectId(leagueId)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid league id." });
  }

  try {
    // Find all active teams in this league, sorted by creation date
    const teams = await Team.find({ league: leagueId, isActive: true }).sort({
      createdAt: 1, // 1 = ascending (oldest first)
    });

    return res.status(200).json({
      success: true,
      teams,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

/**
 * GET /api/teams/:teamId
 * Fetch a single team by its ID
 *
 * Returns the full team document including players array
 */
const getTeamById = async (req, res) => {
  const { teamId } = req.params;

  if (!isValidObjectId(teamId)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid team id." });
  }

  try {
    const team = await Team.findById(teamId).populate(
      "league",
      "name sportType",
    );

    if (!team || !team.isActive) {
      return res
        .status(404)
        .json({ success: false, message: "Team not found." });
    }

    return res.status(200).json({
      success: true,
      team,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

/**
 * PUT /api/teams/:teamId
 * Update a team's information (name and/or coach)
 *
 * Optional: name, coach in request body
 * If name is provided, validates uniqueness within league
 */
const updateTeam = async (req, res) => {
  const { teamId } = req.params;
  const { name, coach, coachUserId } = req.body;

  if (!isValidObjectId(teamId)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid team id." });
  }

  try {
    const team = await Team.findById(teamId);

    if (!team || !team.isActive) {
      return res
        .status(404)
        .json({ success: false, message: "Team not found." });
    }

    if (name && name.trim()) {
      const existingTeam = await Team.findOne({
        league: team.league,
        name: name.trim(),
        isActive: true,
        _id: { $ne: teamId },
      });

      if (existingTeam) {
        return res.status(400).json({
          success: false,
          message: "A team with this name already exists in the league.",
        });
      }

      team.name = name.trim();
    }

    if (coach !== undefined) {
      team.coach = coach;
    }

    if (coachUserId !== undefined) {
      team.coachUserId = coachUserId || null;
    }

    await team.save();

    return res.status(200).json({
      success: true,
      message: "Team updated successfully.",
      team,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

/**
 * DELETE /api/teams/:teamId
 * Soft delete a team (sets isActive to false)
 *
 * Also decrements the league's currentTeamCount
 * Team data is preserved for historical records
 */
const deleteTeam = async (req, res) => {
  const { teamId } = req.params;

  if (!isValidObjectId(teamId)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid team id." });
  }

  try {
    const team = await Team.findById(teamId);

    if (!team || !team.isActive) {
      return res
        .status(404)
        .json({ success: false, message: "Team not found." });
    }

    // Soft delete - just mark as inactive instead of removing from database
    team.isActive = false;
    await team.save();

    // Update the league's team count
    const league = await League.findById(team.league);
    if (league) {
      // Use Math.max to prevent negative counts
      league.currentTeamCount = Math.max(0, league.currentTeamCount - 1);
      await league.save();
    }

    return res.status(200).json({
      success: true,
      message: "Team deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

/**
 * DELETE /api/teams/:teamId/players/:playerId
 * Remove a player from a team's roster
 *
 * Finds the player by ID in the players array and removes them
 */
const removePlayerFromTeam = async (req, res) => {
  const { teamId, playerId } = req.params;

  if (!isValidObjectId(teamId)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid team id." });
  }

  if (!isValidObjectId(playerId)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid player id." });
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const team = await Team.findById(teamId).session(session);

    if (!team || !team.isActive) {
      await session.abortTransaction();
      session.endSession();

      return res
        .status(404)
        .json({ success: false, message: "Team not found." });
    }

    const playerIndex = team.players.findIndex(
      (p) => p._id.toString() === playerId,
    );

    if (playerIndex === -1) {
      await session.abortTransaction();
      session.endSession();

      return res
        .status(404)
        .json({ success: false, message: "Player not found." });
    }

    const player = team.players[playerIndex];
    const linkedUserId = player.linkedUser || null;
    const leagueId = team.league;

    // remove player from roster
    team.players.splice(playerIndex, 1);
    await team.save({ session });

    // remove their league access too if they were linked
    if (linkedUserId) {
      await LeagueMembership.findOneAndDelete(
        {
          league: leagueId,
          user: linkedUserId,
        },
        { session },
      );
    }

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      success: true,
      message: "Player removed successfully.",
      team,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

/**
 * PUT /api/teams/:teamId/players/:playerId
 * Update a player's information
 *
 * Optional: name, jerseyNumber, contactInfo in request body
 * If jerseyNumber is changed, validates it's not taken by another player
 */
const updatePlayer = async (req, res) => {
  const { teamId, playerId } = req.params;
  const { name, jerseyNumber, email, phone, position, goals, assists } = req.body;

  // Validate both IDs
  if (!isValidObjectId(teamId)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid team id." });
  }

  if (!isValidObjectId(playerId)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid player id." });
  }

  try {
    const team = await Team.findById(teamId);

    if (!team || !team.isActive) {
      return res
        .status(404)
        .json({ success: false, message: "Team not found." });
    }

    // Use Mongoose's subdocument helper to find the player
    const player = team.players.id(playerId);

    if (!player) {
      return res
        .status(404)
        .json({ success: false, message: "Player not found." });
    }

    // If updating jersey number, validate it
    if (jerseyNumber != null) {
      const jerseyNum = Number(jerseyNumber);

      // Validate it's a positive integer
      if (!Number.isInteger(jerseyNum) || jerseyNum <= 0) {
        return res.status(400).json({
          success: false,
          message: "Jersey number must be a positive integer.",
        });
      }

      // Check if jersey number is taken by a different player
      const jerseyTaken = team.players.some(
        (p) => p._id.toString() !== playerId && p.jerseyNumber === jerseyNum,
      );

      if (jerseyTaken) {
        return res.status(400).json({
          success: false,
          message: "That jersey number is already taken on this team.",
        });
      }

      player.jerseyNumber = jerseyNum;
    }

    // Update name if provided
    if (name && name.trim()) {
      player.name = name.trim();
    }

    // Update contact info if provided (can be empty string to clear)
    if (email !== undefined) {
      const normalizedEmail = email ? email.trim().toLowerCase() : "";
      player.email = normalizedEmail;

      if (!normalizedEmail) {
        player.inviteStatus = "none";
        player.leagueInvite = null;
      } else if (!player.linkedUser && !player.leagueInvite) {
        player.inviteStatus = "ready";
      }
    }

    if (phone !== undefined) {
      player.phone = phone ? phone.trim() : "";
    }

    if (position !== undefined) {
      player.position = position.trim();
    }
    if (goals !== undefined) {
      player.goals = Number(goals);
    }
    if (assists !== undefined) {
      player.assists = Number(assists);
    }

    await team.save();

    return res.status(200).json({
      success: true,
      message: "Player updated successfully.",
      team,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

const getMyTeams = async (req, res) => {
  try {
    const teams = await Team.find({
      isActive: true,
      $or: [
        { "players.linkedUser": req.userId },
        { coachUserId: req.userId },
      ],
    })
      .populate("league", "name sportType")
      .sort({ createdAt: -1 });

    const formattedTeams = teams.map((team) => {
      const isCoachOfTeam =
        team.coachUserId?.toString() === req.userId;
      const matchedPlayer = team.players.find(
        (player) => player.linkedUser?.toString() === req.userId,
      );

      return {
        _id: team._id,
        name: team.name,
        coach: team.coach,
        coachUserId: team.coachUserId || null,
        league: team.league,
        myRole: isCoachOfTeam ? "coach" : "player",
        myPlayerId: matchedPlayer?._id || null,
        myName: isCoachOfTeam
          ? team.coach || "Coach"
          : matchedPlayer?.name || "",
        myJerseyNumber: matchedPlayer?.jerseyNumber || null,
      };
    });

    return res.status(200).json({
      success: true,
      teams: formattedTeams,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

const leaveTeam = async (req, res) => {
  const { teamId } = req.params;
  const userId = req.userId;

  if (!isValidObjectId(teamId)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid team id." });
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const team = await Team.findById(teamId).session(session);

    if (!team || !team.isActive) {
      await session.abortTransaction();
      session.endSession();

      return res
        .status(404)
        .json({ success: false, message: "Team not found." });
    }

    // find THIS user in players array
    const playerIndex = team.players.findIndex(
      (p) => p.linkedUser?.toString() === userId,
    );

    if (playerIndex === -1) {
      await session.abortTransaction();
      session.endSession();

      return res.status(404).json({
        success: false,
        message: "You are not on this team.",
      });
    }

    const player = team.players[playerIndex];

    // remove player
    team.players.splice(playerIndex, 1);
    await team.save({ session });

    // OPTIONAL: remove league membership
    await LeagueMembership.findOneAndDelete(
      {
        league: team.league,
        user: userId,
      },
      { session },
    );

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      success: true,
      message: "You left the team.",
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    return res.status(500).json({
      success: false,
      message: "Server error.",
      error: error.message,
    });
  }
};

const searchPlayers = async (req, res) => {
  try {
    const { league, club, position } = req.query;

    let query = { isActive: true };
    if (league) query.league = league;
    if (club) query._id = club;

    const teams = await Team.find(query).populate("league", "name sportType");

    let matchedPlayers = [];

    teams.forEach((team) => {
      team.players.forEach((player) => {
        if (position) {
          if (player.position?.toLowerCase() !== position.trim().toLowerCase()) {
            return;
          }
        }
        
        matchedPlayers.push({
          _id: player._id,
          name: player.name,
          jerseyNumber: player.jerseyNumber,
          position: player.position,
          goals: player.goals,
          assists: player.assists,
          email: player.email,
          phone: player.phone,
          club: {
            _id: team._id,
            name: team.name,
          },
          league: {
            _id: team.league?._id,
            name: team.league?.name,
            sportType: team.league?.sportType,
          }
        });
      });
    });

    return res.status(200).json({
      success: true,
      players: matchedPlayers,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

// Export all controller functions for use in routes
module.exports = {
  addTeam,
  addPlayerToTeam,
  getLeagueTeams,
  getTeamById,
  updateTeam,
  deleteTeam,
  removePlayerFromTeam,
  updatePlayer,
  getMyTeams,
  leaveTeam,
  searchPlayers,
};

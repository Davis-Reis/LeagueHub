const mongoose = require("mongoose");
const Team = require("../models/team.model");
const League = require("../models/leagues.model");

// Helper function
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/*
Add a new team to a league
*/
const addTeam = async (req, res) => {
  const { leagueId } = req.params;
  const { name } = req.body;

  // Validate league id
  if (!isValidObjectId(leagueId)) {
    return res.status(400).json({ success: false, message: "Invalid league id." });
  }

  // Ensure team name is provided
  if (!name || !name.trim()) {
    return res.status(400).json({ success: false, message: "Team name is required." });
  }

  try {
    const league = await League.findById(leagueId);

    if (!league) {
      return res.status(404).json({ success: false, message: "League not found." });
    }

    // Prevent exceeding max team count
    if (league.currentTeamCount >= league.maxTeamCount) {
      return res.status(400).json({
        success: false,
        message: "Maximum number of teams already reached.",
      });
    }

    // Prevent duplicate team names within same league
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

    const team = await Team.create({
      league: leagueId,
      name: name.trim(),
      createdBy: req.userId,
    });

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

/*
Add a player to an existing team
*/
const addPlayerToTeam = async (req, res) => {
  const { teamId } = req.params;
  const { name, jerseyNumber, contactInfo } = req.body;

  // Validate team id
  if (!isValidObjectId(teamId)) {
    return res.status(400).json({ success: false, message: "Invalid team id." });
  }

  if (!name || !name.trim() || jerseyNumber == null) {
    return res.status(400).json({
      success: false,
      message: "Player name and jersey number are required.",
    });
  }

  const jerseyNum = Number(jerseyNumber);

  // Validate jersey number
  if (!Number.isInteger(jerseyNum) || jerseyNum <= 0) {
    return res.status(400).json({
      success: false,
      message: "Jersey number must be a positive integer.",
    });
  }

  try {
    const team = await Team.findById(teamId);

    if (!team || !team.isActive) {
      return res.status(404).json({ success: false, message: "Team not found." });
    }

    // Ensure jersey numbers are unique within a team
    const jerseyTaken = team.players.some(
      (player) => player.jerseyNumber === jerseyNum
    );

    if (jerseyTaken) {
      return res.status(400).json({
        success: false,
        message: "That jersey number is already taken on this team.",
      });
    }

    team.players.push({
      name: name.trim(),
      jerseyNumber: jerseyNum,
      contactInfo: contactInfo ? contactInfo.trim() : "",
    });

    await team.save();

    return res.status(201).json({
      success: true,
      message: "Player added successfully.",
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

/*
Fetch all teams for a specific league
Used to display team list on admin dashboard
*/
const getLeagueTeams = async (req, res) => {
  const { leagueId } = req.params;

  if (!isValidObjectId(leagueId)) {
    return res.status(400).json({ success: false, message: "Invalid league id." });
  }

  try {
    const teams = await Team.find({ league: leagueId, isActive: true }).sort({
      createdAt: 1,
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

module.exports = {
  addTeam,
  addPlayerToTeam,
  getLeagueTeams,
};
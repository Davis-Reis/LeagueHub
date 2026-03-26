const { isValidObjectId } = require("mongoose");
const League = require("../models/leagues.model");
const Game = require("../models/games.model");

const getGamesByLeagueId = async (req, res) => {
  try {
    const { leagueId } = req.params;

    // Validate ID
    if (!isValidObjectId(leagueId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid league id.",
      });
    }

    // Check league exists
    const league = await League.findById(leagueId);

    if (!league) {
      return res.status(404).json({
        success: false,
        message: "League not found.",
      });
    }

    // Get games
    const games = await Game.find({ league: leagueId })
      .populate("homeTeam", "name teamName")
      .populate("awayTeam", "name teamName")
      .populate("byeTeam", "name teamName")
      .sort({ week: 1, createdAt: 1 });

    return res.status(200).json({
      success: true,
      league: {
        _id: league._id,
        name: league.name,
      },
      games,
    });
  } catch (error) {
    console.error("Get games by league error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
    });
  }
};

module.exports = { getGamesByLeagueId };

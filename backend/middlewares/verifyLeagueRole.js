const LeagueMembership = require("../models/leagueMembership.model");
const Team = require("../models/teams.model");
const Game = require("../models/games.model");

const verifyLeagueRole = (roles) => async (req, res, next) => {
  try {
    let { leagueId, teamId, gameId } = req.params;

    // if leagueId is not in the route, get it from the team
    if (!leagueId && teamId) {
      const team = await Team.findById(teamId);

      if (!team) {
        return res.status(404).json({
          success: false,
          message: "Team not found",
        });
      }

      leagueId = team.league.toString();
    }

    // if leagueId is not in the route, get it from the game
    if (!leagueId && gameId) {
      const game = await Game.findById(gameId);

      if (!game) {
        return res.status(404).json({
          success: false,
          message: "Game not found",
        });
      }

      leagueId = game.league.toString();
    }

    if (!leagueId) {
      return res.status(400).json({
        success: false,
        message: "League ID is required",
      });
    }

    const membership = await LeagueMembership.findOne({
      league: leagueId,
      user: req.userId,
      status: "active",
    });

    if (!membership || !roles.includes(membership.role)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden",
      });
    }

    req.membership = membership;
    req.leagueId = leagueId;

    next();
  } catch (error) {
    console.error("verifyLeagueRole error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error while verifying role",
    });
  }
};

module.exports = { verifyLeagueRole };

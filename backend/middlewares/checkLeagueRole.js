const LeagueMembership = require("../models/leagueMembership.model");

const checkLeagueRole = async (req, res) => {
  const { leagueId } = req.params;

  const membership = await LeagueMembership.findOne({
    league: leagueId,
    user: req.userId,
    status: "active",
  }).select("role status league user");

  if (!membership) {
    return res.status(404).json({
      success: false,
      message: "Membership not found",
    });
  }

  return res.status(200).json({
    success: true,
    membership,
  });
};

module.exports = { checkLeagueRole };

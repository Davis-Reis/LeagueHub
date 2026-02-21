const LeagueMembership = require("../models/leagueMembership.model");

const verifyLeagueRole = (roles) => async (req, res, next) => {
  const { leagueId } = req.params;

  const membership = await LeagueMembership.findOne({
    league: leagueId,
    user: req.userId,
    status: "active",
  });

  if (!membership || !roles.includes(membership.role)) {
    return res.status(403).json({ success: false, message: "Forbidden" });
  }

  req.membership = membership;
  next();
};

module.exports = { verifyLeagueRole };

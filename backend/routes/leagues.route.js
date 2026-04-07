const express = require("express");
const { verifyToken } = require("../middlewares/verifyToken");
const {
  createLeague,
  getAllLeagues,
  getAdminLeagues,
  getMyLeagues,
  getLeagueById,
  updateLeague,
  deleteLeague,
  restoreLeague,
  getLeagueCoaches,
} = require("../controllers/leagues.controller");
const { verifyLeagueRole } = require("../middlewares/verifyLeagueRole");
const { requireVerified } = require("../middlewares/requireVerified");
const { checkLeagueRole } = require("../middlewares/checkLeagueRole");
const { requireAccountType } = require("../middlewares/requireAccountType");

const router = express.Router();

router.post(
  "/",
  verifyToken,
  requireVerified,
  requireAccountType(["admin"]),
  createLeague,
);
router.get("/", getAllLeagues);
router.get("/admin/:userId", getAdminLeagues);
router.get("/my/memberships", verifyToken, requireVerified, getMyLeagues);
router.get("/:leagueId", getLeagueById);
router.patch(
  "/:leagueId",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin"]),
  updateLeague,
);

router.delete(
  "/:leagueId",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin"]),
  deleteLeague,
);

router.patch(
  "/:leagueId/restore",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin"]),
  restoreLeague,
);

router.get(
  "/:leagueId/membership/me",
  verifyToken,
  requireVerified,
  checkLeagueRole,
);

router.get(
  "/:leagueId/coaches",
  verifyToken,
  requireVerified,
  verifyLeagueRole(["admin"]),
  getLeagueCoaches,
);

module.exports = router;

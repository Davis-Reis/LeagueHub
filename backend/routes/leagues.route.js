const express = require("express");
const { verifyToken } = require("../middlewares/verifyToken");
const {
  createLeague,
  getAllLeagues,
  getLeagueById,
  updateLeague,
  deleteLeague,
  restoreLeague,
} = require("../controllers/leagues.controller");
const { verifyLeagueRole } = require("../middlewares/verifyLeagueRole");

const router = express.Router();

router.post("/", verifyToken, createLeague);
router.get("/", getAllLeagues);
router.get("/:leagueId", getLeagueById);
router.patch(
  "/:leagueId",
  verifyToken,
  verifyLeagueRole(["admin"]),
  updateLeague,
);

router.delete(
  "/:leagueId",
  verifyToken,
  verifyLeagueRole(["admin"]),
  deleteLeague,
);
router.patch(
  "/:leagueId/restore",
  verifyToken,
  verifyLeagueRole(["admin"]),
  restoreLeague,
);

module.exports = router;

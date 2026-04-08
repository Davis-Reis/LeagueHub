const express = require("express");
const {
  signup,
  login,
  logout,
  verifyEmail,
  checkAuth,
  getProfileStats,
  setSeasonTarget,
} = require("../controllers/auth.controller");
const { verifyToken } = require("../middlewares/verifyToken");

const router = express.Router();

router.post("/signup", signup);
router.post("/verify-email", verifyEmail);
router.post("/login", login);
router.post("/logout", logout);

router.get("/check-auth", verifyToken, checkAuth);
router.get("/profile/stats", verifyToken, getProfileStats);
router.put("/profile/target", verifyToken, setSeasonTarget);

module.exports = router;

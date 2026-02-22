const express = require("express");
const {
  signup,
  login,
  logout,
  verifyEmail,
  checkAuth,
} = require("../controllers/auth.controller");
const { verifyToken } = require("../middlewares/verifyToken");

const router = express.Router();

router.post("/signup", signup);
router.post("/verify-email", verifyEmail);
router.post("/login", login);
router.post("/logout", verifyToken, logout);

router.get("/check-auth", verifyToken, checkAuth);

module.exports = router;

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

router.get("/", (req, res) => {
  res.send("Auth router");
});

router.get("/check-auth", verifyToken, checkAuth);

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);

router.post("/verify-email", verifyEmail);

module.exports = router;

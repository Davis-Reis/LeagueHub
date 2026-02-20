const express = require("express");
const { signup, login, logout, verifyEmail } = require("../controllers/auth.controller");

const router = express.Router();

router.get("/", (req, res) => {
  res.send("Auth router");
});

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);

router.post("/verify-email", verifyEmail);

module.exports = router;

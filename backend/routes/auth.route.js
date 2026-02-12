const express = require("express");
const { signup } = require("../controllers/auth.controller");

const router = express.Router();

router.get("/", (req, res) => {
  res.send("Auth router");
});

router.post("/signup", signup);

module.exports = router;

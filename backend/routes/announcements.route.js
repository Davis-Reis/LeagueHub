const express = require("express");
const { verifyToken } = require("../middlewares/verifyToken");
const { getAnnouncements, createAnnouncement, getClubAnnouncements } = require("../controllers/announcements.controller");

const router = express.Router();

router.get("/my-club", verifyToken, getClubAnnouncements);
router.get("/", verifyToken, getAnnouncements);
router.post("/", verifyToken, createAnnouncement);

module.exports = router;

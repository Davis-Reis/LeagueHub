// modules
const express = require("express");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const authRouter = require("../routes/auth.route");
const leagueRouter = require("../routes/leagues.route");
const teamRouter = require("../routes/teams.route");
const gameRouter = require("../routes/games.route");
const leagueInviteRouter = require("../routes/leagueInvite.route");
const announcementRouter = require("../routes/announcements.route");
const attendanceRouter = require("../routes/attendance.route");

// server constants
const app = express();
const PORT = process.env.PORT || 5000;
const HOST = "0.0.0.0";

dotenv.config();

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

// routes
app.use("/api/auth", authRouter);
app.use("/api/leagues", leagueRouter);
app.use("/api/teams", teamRouter);
app.use("/api/games", gameRouter);
app.use("/api/announcements", announcementRouter);
app.use("/api", leagueInviteRouter);
app.use("/api/attendance", attendanceRouter);

connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);
    process.exit(1);
  }
};

app.get("/", (req, res) => {
  res.send("Hello");
});

app.get("/test", (req, res) => {
  res.send("Beans");
});

connectDB()
  .then(() => {
    app.listen(PORT, HOST, () => {
      console.log(`Server listening on ${HOST}:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Error couldn't connect to server:", error);
  });

/**
 * team.model.js
 *
 * Mongoose schema definitions for Team and Player entities.
 * A team belongs to a league and contains a roster of players.
 *
 * Team fields:
 * - league: Reference to parent league (required)
 * - name: Team display name, unique within league (required)
 * - players: Array of player subdocuments
 * - coach: Name of the team's head coach (optional)
 * - createdBy: Reference to admin user who created the team (required)
 * - isActive: Soft delete flag (default: true)
 *
 * Player fields (subdocument):
 * - name: Player's full name (required)
 * - jerseyNumber: Player's jersey number, unique within team (required)
 * - contactInfo: Email or phone number (optional)
 */

const mongoose = require("mongoose");

/**
 * Player Schema (Subdocument)
 *
 * Defines the structure for players embedded within a team.
 * Each player automatically gets a MongoDB _id for identification.
 */
const playerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    jerseyNumber: {
      type: Number,
      required: true,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    position: {
      type: String,
      trim: true,
      default: "Unassigned",
    },

    goals: {
      type: Number,
      default: 0,
    },

    assists: {
      type: Number,
      default: 0,
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    inviteStatus: {
      type: String,
      enum: ["none", "ready", "pending", "accepted", "expired"],
      default: "none",
      index: true,
    },

    leagueInvite: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LeagueInvite",
      default: null,
    },

    linkedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    goals: {
      type: Number,
      default: 0,
    },

    penTaken: {
      type: Number,
      default: 0,
    },
  },
  { _id: true },
);

/**
 * Team Schema
 *
 * Represents a team within a league.
 * Teams use soft deletion (isActive flag) to preserve historical data.
 */
const teamSchema = new mongoose.Schema(
  {
    // Reference to the parent league this team belongs to
    league: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "League", // References the League model
      required: true,
      index: true, // Index for faster queries by league
    },

    // Team's display name - must be unique within the league
    name: {
      type: String,
      required: true,
      trim: true,
    },

    // Array of player subdocuments (embedded documents)
    // Using embedded documents keeps all team data together
    players: {
      type: [playerSchema],
      default: [],
    },

    coach: {
      type: String,
      trim: true,
      default: "",
    },

    coachUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Reference to the admin user who created this team
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // References the User model
      required: true,
    },

    // Soft delete flag - when false, team is "deleted" but data preserved
    // This allows for historical record keeping and potential restoration
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields
  },
);

/**
 * Compound Index
 *
 * Ensures team names are unique within each league.
 * Two teams in different leagues can have the same name,
 * but two teams in the same league cannot.
 */
teamSchema.index({ league: 1, name: 1 }, { unique: true });

// Export the Team model
module.exports = mongoose.model("Team", teamSchema);

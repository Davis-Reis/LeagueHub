const crypto = require("crypto");
const mongoose = require("mongoose");
const LeagueInvite = require("../models/leagueInvite.model");
const LeagueMembership = require("../models/leagueMembership.model");
const User = require("../models/users.model");
const Team = require("../models/teams.model");
const { sendLeagueInviteEmail } = require("../utils/emails");

const createInvite = async (req, res) => {
  const { leagueId } = req.params;
  const { email, role, teamId, playerId } = req.body;

  if (!email || !role) {
    return res.status(400).json({
      success: false,
      message: "Email and role are required.",
    });
  }

  const isPlayerInvite = role === "player";
  if (isPlayerInvite && (!teamId || !playerId)) {
    return res.status(400).json({
      success: false,
      message: "teamId and playerId are required for player invites.",
    });
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const membership = await LeagueMembership.findOne({
      league: leagueId,
      user: req.userId,
      status: "active",
    }).session(session);

    if (!membership || !["admin", "coach"].includes(membership.role)) {
      await session.abortTransaction();
      session.endSession();
      return res.status(403).json({
        success: false,
        message: "You do not have permission to send invites.",
      });
    }

    if (membership.role === "coach" && role !== "player") {
      await session.abortTransaction();
      session.endSession();
      return res.status(403).json({
        success: false,
        message: "Coaches can only invite players.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    let team = null;
    let player = null;

    if (isPlayerInvite) {
      team = await Team.findById(teamId).session(session);
      if (!team || !team.isActive) {
        await session.abortTransaction();
        session.endSession();
        return res
          .status(404)
          .json({ success: false, message: "Team not found." });
      }

      if (team.league.toString() !== leagueId) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({
          success: false,
          message: "Team does not belong to this league.",
        });
      }

      if (
        membership.role === "coach" &&
        (!team.coachUserId || team.coachUserId.toString() !== req.userId)
      ) {
        await session.abortTransaction();
        session.endSession();
        return res.status(403).json({
          success: false,
          message: "You can only invite players to teams you are assigned to.",
        });
      }

      player = team.players.id(playerId);
      if (!player) {
        await session.abortTransaction();
        session.endSession();
        return res
          .status(404)
          .json({ success: false, message: "Player not found." });
      }

      if (player.email !== normalizedEmail) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({
          success: false,
          message: "Invite email must match the player's email.",
        });
      }
    }

    const existingPendingInvite = await LeagueInvite.findOne({
      league: leagueId,
      email: normalizedEmail,
      status: "pending",
    }).session(session);

    if (existingPendingInvite) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        success: false,
        message: "A pending invite already exists for this email.",
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    }).session(session);

    if (existingUser) {
      const existingMembership = await LeagueMembership.findOne({
        league: leagueId,
        user: existingUser._id,
      }).session(session);

      if (existingMembership) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({
          success: false,
          message: "User is already a member of this league.",
        });
      }
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24);

    const inviteData = {
      league: leagueId,
      email: normalizedEmail,
      role,
      invitedBy: req.userId,
      tokenHash,
      expiresAt,
    };

    if (isPlayerInvite) {
      inviteData.team = teamId;
      inviteData.playerId = playerId;
    }

    const invite = await LeagueInvite.create([inviteData], { session });

    if (isPlayerInvite && player && team) {
      player.leagueInvite = invite[0]._id;
      player.inviteStatus = "pending";
      await team.save({ session });
    }

    const inviteLink = `${process.env.CLIENT_URL}/invite/accept?token=${rawToken}`;

    await session.commitTransaction();
    session.endSession();

    try {
      await sendLeagueInviteEmail(normalizedEmail, inviteLink, role);
    } catch (error) {
      console.error("invite saved but email failed:", error);
    }

    console.log(`\n========== INVITE LINK ==========`);
    console.log(`Email: ${normalizedEmail}`);
    console.log(`Role:  ${role}`);
    console.log(`Link:  ${inviteLink}`);
    console.log(`=================================\n`);

    return res.status(201).json({
      success: true,
      message: "Invite created successfully.",
      inviteId: invite[0]._id,
      inviteLink,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    return res.status(500).json({
      success: false,
      message: "Failed to create invite.",
      error: error.message,
    });
  }
};

const acceptInvite = async (req, res) => {
  const { token } = req.body;

  if (!token) {
    return res.status(400).json({
      success: false,
      message: "Token is required.",
    });
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const invite = await LeagueInvite.findOne({
      tokenHash,
      status: "pending",
      expiresAt: { $gt: new Date() },
    }).session(session);

    if (!invite) {
      await session.abortTransaction();
      session.endSession();

      return res.status(400).json({
        success: false,
        message: "Invalid or expired invite.",
      });
    }

    const user = await User.findById(req.userId).session(session);

    if (!user || user.email.toLowerCase().trim() !== invite.email) {
      await session.abortTransaction();
      session.endSession();

      return res.status(403).json({
        success: false,
        message: "This invite does not belong to your account.",
      });
    }

    const existing = await LeagueMembership.findOne({
      league: invite.league,
      user: user._id,
    }).session(session);

    if (existing) {
      await session.abortTransaction();
      session.endSession();

      return res.status(400).json({
        success: false,
        message: "Already a member.",
      });
    }

    const membership = await LeagueMembership.create(
      [
        {
          league: invite.league,
          user: user._id,
          role: invite.role,
          status: "active",
        },
      ],
      { session },
    );

    if (invite.team && invite.playerId) {
      const team = await Team.findById(invite.team).session(session);

      if (team) {
        const player = team.players.id(invite.playerId);

        if (player) {
          player.inviteStatus = "accepted";
          player.linkedUser = user._id;

          await team.save({ session });
        }
      }
    }

    invite.status = "accepted";
    await invite.save({ session });

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      success: true,
      message: "Successfully joined the league!",
      membership: membership[0],
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to accept invite.",
    });
  }
};

const validateInvite = async (req, res) => {
  const { token } = req.query;

  if (!token) {
    return res.status(400).json({
      success: false,
      message: "Token required.",
    });
  }

  try {
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const invite = await LeagueInvite.findOne({
      tokenHash,
      status: "pending",
      expiresAt: { $gt: new Date() },
    }).populate("league");

    if (!invite || !invite.league) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired invite.",
      });
    }

    return res.status(200).json({
      success: true,
      invite: {
        leagueName: invite.league.name,
        role: invite.role,
        email: invite.email,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to validate invite.",
    });
  }
};

module.exports = { createInvite, acceptInvite, validateInvite };

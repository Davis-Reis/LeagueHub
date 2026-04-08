const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: { type: String, required: true, select: false },

    systemRole: {
      type: String,
      enum: ["user", "super_admin"],
      default: "user",
      index: true,
    },

    accountType: {
      type: String,
      enum: ["admin", "coach", "player"],
      required: true,
      default: "player",
      index: true,
    },

    phone: { type: String, trim: true },
    avatarUrl: { type: String, trim: true },

    lastLogin: { type: Date },

    isVerified: { type: Boolean, default: false },

    verificationToken: { type: String, select: false },
    verificationTokenExpiration: { type: Date, select: false },

    resetPasswordToken: { type: String, select: false },
    resetPasswordTokenExpiration: { type: Date, select: false },

    seasonTargets: {
      type: [
        {
          season: { type: String, required: true },
          target: { type: Number, required: true, default: 0 },
        },
      ],
      default: [],
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);

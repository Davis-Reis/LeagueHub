const bcryptjs = require("bcryptjs");
const dotenv = require("dotenv");
const User = require("../models/user.model");
const { generateTokenAndSetCookie } = require("../utils/token");
const { sendVerificationEmail } = require("../utils/emails");

dotenv.config();

const signup = async (req, res) => {
  const { firstName, lastName, email, password } = req.body;

  try {
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields. Please try again.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return res
        .status(400)
        .json({ success: false, message: "User already exists." });
    }

    const encryptedPass = await bcryptjs.hash(password, 10);

    const verificationToken = Math.floor(
      100000 + Math.random() * 900000,
    ).toString();

    const newUser = new User({
      firstName,
      lastName,
      email: normalizedEmail,
      password: encryptedPass,
      verificationToken,
      verificationTokenExpiration: Date.now() + 24 * 60 * 60 * 1000,
    });

    await newUser.save();

    await sendVerificationEmail(newUser.email, verificationToken);

    // remove sensitive fields
    const userObj = newUser.toObject();
    delete userObj.password;
    delete userObj.resetPasswordToken;
    delete userObj.resetPasswordTokenExpiration;
    delete userObj.verificationToken;
    delete userObj.verificationTokenExpiration;

    return res.status(201).json({
      success: true,
      message: "User was created!",
      user: userObj,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

const verifyEmail = async (req, res) => {
  const { verificationCode } = req.body;

  if (!verificationCode) {
    return res.status(400).json({
      success: false,
      message: "Verification code is required. Please try again.",
    });
  }

  try {
    const user = await User.findOne({
      verificationToken: verificationCode,
      verificationTokenExpiration: { $gt: Date.now() },
    }).select("+verificationToken");

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired verification code.",
      });
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpiration = undefined;

    await user.save();

    generateTokenAndSetCookie(res, user._id);

    return res
      .status(200)
      .json({ success: true, message: "User successfully verified." });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields. Please try again.",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials. Please try again.",
      });
    }

    const passwordMatch = await bcryptjs.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials. Please try again.",
      });
    }

    if (!user.isVerified) {
      return res
        .status(403)
        .json({ success: false, message: "Please verify your email first." });
    }

    generateTokenAndSetCookie(res, user._id);

    user.lastLogin = new Date();
    await user.save();

    // remove sensitive fields
    const userObj = user.toObject();
    delete userObj.password;
    delete userObj.resetPasswordToken;
    delete userObj.resetPasswordTokenExpiration;
    delete userObj.verificationToken;
    delete userObj.verificationTokenExpiration;

    return res.status(200).json({
      success: true,
      message: "Logged in successfully",
      user: userObj,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

const logout = async (req, res) => {
  res.clearCookie("token");
  res.status(200).json({ success: true, message: "Logged out successfully." });
};

const checkAuth = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select(
      "-password -resetPasswordToken -resetPasswordTokenExpiration -verificationToken -verificationTokenExpiration",
    );

    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "User not found." });
    }

    return res.status(200).json({ success: true, user });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

module.exports = { signup, login, logout, verifyEmail, checkAuth };

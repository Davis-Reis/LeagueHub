const bcryptjs = require("bcryptjs");
const User = require("../models/User");
const { generateTokenAndSetCookie } = require("../utils/token");

const signup = async (req, res) => {
  const { firstName, lastName, email, password } = req.body;

  const newUser = new User({
    firstName,
    lastName,
    email,
    password,
  });

  try {
    await newUser.save();
    return res.status(201).json({ message: "User was created!" });
  } catch (error) {
    return res.status(500).json({
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Missing credentials. Please try again.",
    });
  }

  try {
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

    // Optional: block login if not verified
    // if (!user.isVerified) {
    //   return res.status(403).json({ success: false, message: "Please verify your email first." });
    // }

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
    return res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

const logout = async (req, res) => {
  res.clearCookie("token");
  res.status(200).json({ success: true, message: "Logged out successfully." });
};

module.exports = { signup, login };

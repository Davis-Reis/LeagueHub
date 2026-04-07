// required modules
const bcryptjs = require("bcryptjs");
const User = require("../models/users.model");
const { generateTokenAndSetCookie } = require("../utils/token");
const { sendVerificationEmail } = require("../utils/emails");

// helper to remove sensitive fields
const sanitizeUser = (userDoc) => {
  const userObj = userDoc.toObject();
  delete userObj.password;
  delete userObj.resetPasswordToken;
  delete userObj.resetPasswordTokenExpiration;
  delete userObj.verificationToken;
  delete userObj.verificationTokenExpiration;
  return userObj;
};

// signup api
// POST /api/auth/signup
const signup = async (req, res) => {
  // get the desired inputs
  const { firstName, lastName, email, password, accountType } = req.body;

  const validAccountTypes = ["admin", "coach", "player"];
  if (!firstName || !lastName || !email || !password || !accountType) {
    return res.status(400).json({
      success: false,
      message: "Missing required fields. Please try again.",
    });
  }
  if (!validAccountTypes.includes(accountType)) {
    return res.status(400).json({
      success: false,
      message: "Invalid account type. Must be admin, coach, or player.",
    });
  }

  try {
    // normalize the email (someone could sign up as Test@gmail.com) and without normalizing
    // could collide with someone that has test@gmail.com
    const normalizedEmail = email.toLowerCase().trim();

    // check if that user already exists in our database, if so return error
    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return res
        .status(400)
        .json({ success: false, message: "User already exists." });
    }

    // encrpyt the password given using bcrypt, allows us to store our password
    // in our database without giving idea about what it is
    const encryptedPass = await bcryptjs.hash(password, 10);

    // generate the 6 digit code for verifiying email
    const verificationToken = Math.floor(
      100000 + Math.random() * 900000,
    ).toString();

    // create the user with passed inputs
    const newUser = new User({
      firstName,
      lastName,
      email: normalizedEmail,
      password: encryptedPass,
      accountType,
      isVerified: false,
      verificationToken,
      verificationTokenExpiration: Date.now() + 24 * 60 * 60 * 1000,
    });

    // save to database
    await newUser.save();

    // send verification email (non-blocking — signup succeeds even if email fails)
    try {
      await sendVerificationEmail(newUser.email, verificationToken);
    } catch (emailErr) {
      console.error("Verification email failed (non-fatal):", emailErr.message);
    }

    // give access to website
    generateTokenAndSetCookie(res, newUser._id);

    return res.status(201).json({
      success: true,
      message: "User was created!",
      user: sanitizeUser(newUser),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

// verifyEmail api
// POST /api/auth/verify-email
const verifyEmail = async (req, res) => {
  // get the verification code
  const { verificationCode } = req.body || {};

  // make sure that it isn't empty
  if (!verificationCode) {
    return res.status(400).json({
      success: false,
      message: "Verification code is required. Please try again.",
    });
  }

  try {
    // find user via the given verification code
    const user = await User.findOne({
      verificationToken: verificationCode,
      verificationTokenExpiration: { $gt: Date.now() },
    }).select("+verificationToken");

    // if we can't then, either it is the wrong code or it has expired
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired verification code.",
      });
    }

    // if we do find a user, update it's data
    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpiration = undefined;

    // save the changes to database
    await user.save();

    // give access to website
    generateTokenAndSetCookie(res, user._id);

    return res.status(200).json({
      success: true,
      message: "User successfully verified.",
      user: sanitizeUser(user),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

// login api
// POST /api/auth/login
const login = async (req, res) => {
  // get the email and password
  const { email, password } = req.body;

  // ensures that email and password isn't empty
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Missing required fields. Please try again.",
    });
  }

  try {
    // find user in our database with the given email
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    // check if it exists, if not return
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials. Please try again.",
      });
    }

    // check if given password matches our password in the database
    const passwordMatch = await bcryptjs.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials. Please try again.",
      });
    }

    // give access to website
    generateTokenAndSetCookie(res, user._id);

    // update the last login
    user.lastLogin = new Date();
    // save the data
    await user.save();

    return res.status(200).json({
      success: true,
      message: user.isVerified
        ? "Logged in successfully"
        : "Logged in. Please verify your email to continue.",
      user: sanitizeUser(user),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

// logout api
// POST /api/auth/logout
const logout = async (req, res) => {
  // remove any cookie given
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
  });

  return res
    .status(200)
    .json({ success: true, message: "Logged out successfully." });
};

// checkAuth api
// GET /api/auth/check-auth
const checkAuth = async (req, res) => {
  try {
    // find the current user logged in
    const user = await User.findById(req.userId).select(
      "-password -resetPasswordToken -resetPasswordTokenExpiration -verificationToken -verificationTokenExpiration",
    );

    // if user does not exist, return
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

// export functions
module.exports = { signup, login, logout, verifyEmail, checkAuth };

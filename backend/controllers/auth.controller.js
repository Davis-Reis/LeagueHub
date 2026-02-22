// required modules
const bcryptjs = require("bcryptjs");
const User = require("../models/users.model");
const { generateTokenAndSetCookie } = require("../utils/token");
const { sendVerificationEmail } = require("../utils/emails");

// signup api
// POST /api/auth/signup
// signs up the user with given first name, last name, email, and password
const signup = async (req, res) => {
  // get the desired inputs
  const { firstName, lastName, email, password } = req.body;

  // checks and makes sure that fields aren't empty, if so return error
  if (!firstName || !lastName || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "Missing required fields. Please try again.",
    });
  }

  // try catch block to handle errors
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
      email: normalizedEmail, // pass in normalized email
      password: encryptedPass, // pass in encrypted password instead of raw password
      verificationToken,
      verificationTokenExpiration: Date.now() + 24 * 60 * 60 * 1000,
    });

    // save user to the database
    await newUser.save();

    // send verification email to the given email, and with the generated 6 digit code
    await sendVerificationEmail(newUser.email, verificationToken);

    // remove sensitive fields
    const userObj = newUser.toObject();
    delete userObj.password;
    delete userObj.resetPasswordToken;
    delete userObj.resetPasswordTokenExpiration;
    delete userObj.verificationToken;
    delete userObj.verificationTokenExpiration;

    // return success
    return res.status(201).json({
      success: true,
      message: "User was created!",
      user: userObj,
    });
  } catch (error) {
    // return errors
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

// verifyEmail api
// POST /api/auth/verify-email
// verifies the current email with given code
const verifyEmail = async (req, res) => {
  // get the verification code
  const { verificationCode } = req.body;

  // make sure that it isn't empty
  if (!verificationCode) {
    return res.status(400).json({
      success: false,
      message: "Verification code is required. Please try again.",
    });
  }

  // try catch block to handle errors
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
    user.isVerified = true; // verify the user
    user.verificationToken = undefined; // delete code
    user.verificationTokenExpiration = undefined; // delete expiration date

    // save the changes to database
    await user.save();

    // generate and set cookies, basically allow user to use our website
    generateTokenAndSetCookie(res, user._id);

    // return success
    return res
      .status(200)
      .json({ success: true, message: "User successfully verified." });
  } catch (error) {
    // return error
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

// login api
// POST /api/auth/login
// logs in the user with given email and password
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

  // try catch block to handle errors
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
    // checks via bcrypt compare, it compares the passed in password with our hashed password
    const passwordMatch = await bcryptjs.compare(password, user.password);

    // if it doesn't then return
    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials. Please try again.",
      });
    }

    // ensure that user is verified first before being able to log in to the website
    if (!user.isVerified) {
      return res
        .status(403)
        .json({ success: false, message: "Please verify your email first." });
    }

    // give access to website
    generateTokenAndSetCookie(res, user._id);

    // update the last login
    user.lastLogin = new Date();

    // save the data
    await user.save();

    // remove sensitive fields
    const userObj = user.toObject();
    delete userObj.password;
    delete userObj.resetPasswordToken;
    delete userObj.resetPasswordTokenExpiration;
    delete userObj.verificationToken;
    delete userObj.verificationTokenExpiration;

    // return success
    return res.status(200).json({
      success: true,
      message: "Logged in successfully",
      user: userObj,
    });
  } catch (error) {
    // return error
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

// logout api
// POST /api/auth/login
// logs the current user out
const logout = async (req, res) => {
  // remove any cookie given
  res.clearCookie("token");

  // return success
  res.status(200).json({ success: true, message: "Logged out successfully." });
};

// checkAuth api
// POST /api/auth/check-auth
// helper function, to use if we need to check that user is authenticated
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

    // return success
    return res.status(200).json({ success: true, user });
  } catch (error) {
    // return error
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

// export functions
module.exports = { signup, login, logout, verifyEmail, checkAuth };

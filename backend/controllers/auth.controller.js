const User = require("../models/User");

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

module.exports = { signup };

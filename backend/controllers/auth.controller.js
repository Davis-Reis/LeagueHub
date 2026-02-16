const User = require("../models/User");
const bcrypt = require("bcrypt");

const signup = async (req, res) => {
  const { firstName, lastName, email, password } = req.body;

  const encryptedPass = await bcrypt.hash(password, 10)
  const newUser = new User({
    firstName,
    lastName,
    email,
    password:encryptedPass,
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

const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken")
const dotenv = require("dotenv");


dotenv.config();
const signup = async (req, res) => {
  const { firstName, lastName, email, role, password } = req.body;

  const encryptedPass = await bcrypt.hash(password, 10)
  const newUser = new User({
    firstName,
    lastName,
    email,
    role,
    password:encryptedPass,
  });

  try {
    await newUser.save();
    const token = jwt.sign({ userId: newUser._id }, 
                            process.env.JWT_SECRET,
                            { expiresIn: "7d" }
                          );
    return res.status(201).json({ message: "User was created!" }, token);
  } catch (error) {
    return res.status(500).json({
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

module.exports = { signup };

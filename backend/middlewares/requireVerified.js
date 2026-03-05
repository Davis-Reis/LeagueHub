const User = require("../models/users.model");

const requireVerified = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select("isVerified");
    if (!user) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email to continue.",
      });
    }
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

module.exports = { requireVerified };

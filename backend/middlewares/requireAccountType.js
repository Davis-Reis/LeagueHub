const User = require("../models/users.model");

const requireAccountType = (allowedTypes) => {
  return async (req, res, next) => {
    try {
      const user = await User.findById(req.userId).select("accountType");
      if (!user) {
        return res
          .status(401)
          .json({ success: false, message: "Unauthorized" });
      }
      if (!allowedTypes.includes(user.accountType)) {
        return res.status(403).json({
          success: false,
          message: `This action requires an ${allowedTypes.join(" or ")} account.`,
        });
      }
      req.accountType = user.accountType;
      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Server error! Please try again.",
        error: error.message,
      });
    }
  };
};

module.exports = { requireAccountType };

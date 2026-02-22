const jwt = require("jsonwebtoken");

// middleware to verify the token
const verifyToken = (req, res, next) => {
  // get token from current user logged in
  const token = req.cookies.token;

  // if none exists then, return
  if (!token) {
    return res
      .status(401)
      .json({ success: false, message: "Unauthorized - no token provided." });
  }

  // try catch block to handle errors
  try {
    // decode the token provided
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // if nothing, then this token is invalid
    if (!decoded) {
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized - invalid token." });
    }

    // token is verified, set user with the decoded userId
    req.userId = decoded.userId;

    // call the next function
    next();
  } catch (error) {
    // return error
    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError"
    ) {
      return res
        .status(401)
        .json({
          success: false,
          message: "Unauthorized - token expired or invalid.",
        });
    }

    return res.status(500).json({
      success: false,
      message: "Server error! Please try again.",
      error: error.message,
    });
  }
};

module.exports = { verifyToken };

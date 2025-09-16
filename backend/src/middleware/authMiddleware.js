const jwt = require("jsonwebtoken");
const User = require("../models/User");

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Basic middleware to verify JWT token
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        code: 401,
        message: "Access token is required",
        data: null,
      });
    }

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);

    // Add user info to request object (simplified version)
    req.user = {
      userId: decoded.userId,
      username: decoded.username,
      email: decoded.email,
      role: decoded.role,
    };

    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        code: 401,
        message: "Invalid token",
        data: null,
      });
    }

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        code: 401,
        message: "Token expired",
        data: null,
      });
    }

    return res.status(500).json({
      code: 500,
      message: "Token verification failed",
      data: null,
    });
  }
};

// Middleware to check if user has admin role
const requireAdmin = (req, res, next) => {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({
      code: 403,
      message: "Admin access required",
      data: null,
    });
  }
  next();
};

// Middleware to check multiple roles
const requireRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        code: 403,
        message: `Access denied. Required roles: ${roles.join(", ")}`,
        data: null,
      });
    }
    next();
  };
};

console.log("✅ Auth middleware loaded successfully");

module.exports = {
  authenticateToken,
  requireAdmin,
  requireRoles,
};

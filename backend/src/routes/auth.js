// src/routes/auth.js - Fixed version
const express = require("express");

// Check if controller is properly imported
console.log("🔍 Importing authController...");
const authController = require("../controllers/authController");
console.log("✅ authController imported:", typeof authController);

// Check if middleware is properly imported
console.log("🔍 Importing authMiddleware...");
const { authenticateToken } = require("../middleware/authMiddleware");
console.log("✅ authMiddleware imported:", typeof authenticateToken);

const router = express.Router();

// Debug each controller function before using it
console.log("🔍 Checking controller functions:");
console.log(
  "- initializeRolesAndUsers:",
  typeof authController.initializeRolesAndUsers
);
console.log("- login:", typeof authController.login);
console.log("- register:", typeof authController.register);
console.log("- logout:", typeof authController.logout);
console.log("- verifyToken:", typeof authController.verifyToken);

// Initialize roles and users
router.post("/init", (req, res, next) => {
  console.log("📝 POST /init called");
  if (typeof authController.initializeRolesAndUsers !== "function") {
    console.error("❌ initializeRolesAndUsers is not a function");
    return res.status(500).json({ error: "Controller function not found" });
  }
  authController.initializeRolesAndUsers(req, res, next);
});

// Authentication/Login
router.post("/authentication", (req, res, next) => {
  console.log("📝 POST /authentication called");
  if (typeof authController.login !== "function") {
    console.error("❌ login is not a function");
    return res.status(500).json({ error: "Controller function not found" });
  }
  authController.login(req, res, next);
});

// Register new user
router.post("/register", (req, res, next) => {
  console.log("📝 POST /register called");
  if (typeof authController.register !== "function") {
    console.error("❌ register is not a function");
    return res.status(500).json({ error: "Controller function not found" });
  }
  authController.register(req, res, next);
});

// Logout user
router.post("/logout", (req, res, next) => {
  console.log("📝 POST /logout called");
  if (typeof authController.logout !== "function") {
    console.error("❌ logout is not a function");
    return res.status(500).json({ error: "Controller function not found" });
  }
  authController.logout(req, res, next);
});

// Verify JWT token
router.post("/verify-token", (req, res, next) => {
  console.log("📝 POST /verify-token called");
  if (typeof authController.verifyToken !== "function") {
    console.error("❌ verifyToken is not a function");
    return res.status(500).json({ error: "Controller function not found" });
  }
  authController.verifyToken(req, res, next);
});

// Protected routes (only add if controller functions exist)
if (typeof authController.refreshToken === "function") {
  router.post("/refresh-token", authenticateToken, authController.refreshToken);
}

if (typeof authController.getProfile === "function") {
  router.get("/profile", authenticateToken, authController.getProfile);
}

if (typeof authController.updateProfile === "function") {
  router.put("/profile", authenticateToken, authController.updateProfile);
}

if (typeof authController.changePassword === "function") {
  router.put(
    "/change-password",
    authenticateToken,
    authController.changePassword
  );
}

console.log("✅ Auth routes configured successfully");

module.exports = router;

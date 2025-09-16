const express = require("express");
const userController = require("../controllers/userController");

const router = express.Router();

// Basic user routes (simplified for now)
router.get("/getAllUsers", userController.getAllUsers);
router.get("/getUser/:id", userController.getUserById);
router.put("/updateUser/:id", userController.updateUser);
router.delete("/deleteUser/:id", userController.deleteUser);

// Profile routes
router.get("/profile", userController.getCurrentUserProfile);
router.put("/profile", userController.updateCurrentUserProfile);
router.put("/change-password", userController.changeCurrentUserPassword);

console.log("✅ User routes configured successfully");

module.exports = router;

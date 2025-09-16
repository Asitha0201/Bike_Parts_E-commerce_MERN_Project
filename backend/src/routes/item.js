const express = require("express");
const itemController = require("../controllers/itemController");

const router = express.Router();

// Public routes (no authentication required for now)
router.get("/item-list", itemController.getAllItems);
router.get("/by-id/:id", itemController.getItemById);
router.get("/search", itemController.searchItems);
router.get("/category/:category", itemController.getItemsByCategory);
router.get("/categories", itemController.getCategories);

// Admin routes (simplified for now)
router.post("/init", itemController.initializeItems);
router.post("/save", itemController.saveItem);
router.put("/:id", itemController.updateItem);
router.delete("/:id", itemController.deleteItem);

console.log("✅ Item routes configured successfully");

module.exports = router;

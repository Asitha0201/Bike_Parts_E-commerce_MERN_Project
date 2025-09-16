const express = require("express");
const orderController = require("../controllers/orderController");
const { authenticateToken, requireAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

// Order routes with authentication
router.post("/save", authenticateToken, orderController.createOrder);
router.get("/getAllOrders", authenticateToken, requireAdmin, orderController.getAllOrders);
router.get("/viewOrder/:id", authenticateToken, orderController.getOrderById);
router.get("/my-orders", authenticateToken, orderController.getMyOrders);
router.put("/changeOrderStatus/:id", express.text(), authenticateToken, requireAdmin, orderController.changeOrderStatus);
router.put("/cancel/:id", authenticateToken, orderController.cancelOrder);
router.get("/track/:id", authenticateToken, orderController.trackOrder);

console.log("✅ Order routes configured successfully");

module.exports = router;

const express = require("express");
const dashboardController = require("../controllers/dashboardController");
const {
  authenticateToken,
  requireAdmin,
  requireRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Apply authentication middleware to all dashboard routes
router.use(authenticateToken);

// Get dashboard stats (Admin only)
router.get("/stats", requireAdmin, dashboardController.getDashboardStats);

// Get recent orders (Admin and specific users)
router.get(
  "/recent-orders",
  requireRoles("ADMIN", "CUSTOMER"),
  dashboardController.getRecentOrders
);

// Get low stock items (Admin only)
router.get("/low-stock", requireAdmin, dashboardController.getLowStockItems);

// Get sales overview (Admin only)
router.get(
  "/sales-overview",
  requireAdmin,
  dashboardController.getSalesOverview
);

// Get annual sales data (Admin only)
router.get(
  "/annual-sales",
  requireAdmin,
  dashboardController.getAnnualSalesData
);

// Get monthly sales trend (Admin only)
router.get(
  "/monthly-trend",
  requireAdmin,
  dashboardController.getMonthlySalesTrend
);

// Get top selling items (Admin only)
router.get(
  "/top-selling-items",
  requireAdmin,
  dashboardController.getTopSellingItems
);

// Get customer analytics (Admin only)
router.get(
  "/customer-analytics",
  requireAdmin,
  dashboardController.getCustomerAnalytics
);

// Get revenue by category (Admin only)
router.get(
  "/revenue-by-category",
  requireAdmin,
  dashboardController.getRevenueByCategory
);

// Get order status distribution (Admin only)
router.get(
  "/order-status-distribution",
  requireAdmin,
  dashboardController.getOrderStatusDistribution
);

// Get inventory turnover (Admin only)
router.get(
  "/inventory-turnover",
  requireAdmin,
  dashboardController.getInventoryTurnover
);

// Get customer dashboard stats (Customer specific)
router.get(
  "/customer-stats",
  requireRoles("CUSTOMER"),
  dashboardController.getCustomerDashboardStats
);

module.exports = router;

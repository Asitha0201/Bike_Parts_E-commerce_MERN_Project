const User = require("../models/User");
const Order = require("../models/Order");
const Item = require("../models/Item");
const mongoose = require("mongoose");

// Get dashboard stats (Admin)
const getDashboardStats = async (req, res) => {
  try {
    // Get current date ranges
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfYear = new Date(today.getFullYear(), 0, 1);
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const endOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);

    // Get total counts
    const totalCustomers = await User.countDocuments({
      role: await mongoose.model("Role").findOne({ name: "CUSTOMER" })._id,
    });

    const totalOrders = await Order.countDocuments({});
    const totalItems = await Item.countDocuments({});

    // Get revenue data
    const totalRevenue = await Order.aggregate([
      { $match: { status: { $ne: "CANCELLED" } } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);

    const monthlyRevenue = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfMonth },
          status: { $ne: "CANCELLED" },
        },
      },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);

    const lastMonthRevenue = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: lastMonth, $lt: endOfLastMonth },
          status: { $ne: "CANCELLED" },
        },
      },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);

    // Get low stock items count
    const lowStockCount = await Item.countDocuments({
      stockQuantity: { $lte: 10 }, // Items with 10 or less in stock
    });

    // Calculate growth percentage
    const currentRevenue = monthlyRevenue[0]?.total || 0;
    const previousRevenue = lastMonthRevenue[0]?.total || 0;
    const revenueGrowth =
      previousRevenue > 0
        ? (
            ((currentRevenue - previousRevenue) / previousRevenue) *
            100
          ).toFixed(2)
        : 0;

    // Get pending orders count
    const pendingOrders = await Order.countDocuments({ status: "PENDING" });

    // Get completed orders this month
    const completedOrdersThisMonth = await Order.countDocuments({
      status: "COMPLETED",
      createdAt: { $gte: startOfMonth },
    });

    const stats = {
      totalOrders,
      totalRevenue: totalRevenue[0]?.total || 0,
      monthlyRevenue: currentRevenue,
      revenueGrowth: parseFloat(revenueGrowth),
      totalCustomers,
      totalItems,
      lowStockItems: lowStockCount,
      pendingOrders,
      completedOrdersThisMonth,
      lastUpdated: new Date(),
    };

    res.json({
      code: 200,
      message: "Dashboard stats retrieved successfully",
      data: stats,
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    res.status(500).json({
      code: 500,
      message: "Error retrieving dashboard stats: " + error.message,
      data: null,
    });
  }
};

// Get recent orders
const getRecentOrders = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const page = parseInt(req.query.page) || 0;
    const skip = page * limit;

    // If user is customer, only show their orders
    let matchCondition = {};
    if (req.user.role === "CUSTOMER") {
      matchCondition.customer = req.user.userId;
    }

    const recentOrders = await Order.find(matchCondition)
      .populate("customer", "firstName lastName username email")
      .populate("orderItems")
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .lean();

    // Format the response
    const formattedOrders = recentOrders.map((order) => ({
      orderId: order._id,
      orderNumber: order.orderNumber || `ORD-${order._id.toString().slice(-6)}`,
      customerName: order.customer
        ? `${order.customer.firstName} ${order.customer.lastName}`
        : "Unknown Customer",
      customerEmail: order.customer?.email,
      total: order.totalAmount,
      status: order.status,
      itemsCount: order.orderItems?.length || 0,
      date: order.createdAt,
      paymentMethod: order.paymentMethod || "N/A",
    }));

    const totalCount = await Order.countDocuments(matchCondition);

    res.json({
      code: 200,
      message: "Recent orders retrieved successfully",
      data: {
        orders: formattedOrders,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalCount / limit),
          totalOrders: totalCount,
          hasNext: (page + 1) * limit < totalCount,
          hasPrev: page > 0,
        },
      },
    });
  } catch (error) {
    console.error("Recent orders error:", error);
    res.status(500).json({
      code: 500,
      message: "Error retrieving recent orders: " + error.message,
      data: null,
    });
  }
};

// Get low stock items
const getLowStockItems = async (req, res) => {
  try {
    const threshold = parseInt(req.query.threshold) || 10;
    const limit = parseInt(req.query.limit) || 20;

    const lowStockItems = await Item.find({
      stockQuantity: { $lte: threshold },
      activeState: true,
    })
      .sort({ stockQuantity: 1 })
      .limit(limit)
      .lean();

    // Format the response
    const formattedItems = lowStockItems.map((item) => ({
      itemId: item._id,
      itemName: item.itemName,
      currentStock: item.stockQuantity,
      threshold: threshold,
      price: item.itemPrice,
      category: item.category,
      supplier: item.supplier,
      lastRestocked: item.lastRestocked,
      stockStatus: item.stockQuantity === 0 ? "OUT_OF_STOCK" : "LOW_STOCK",
    }));

    res.json({
      code: 200,
      message: "Low stock items retrieved successfully",
      data: {
        items: formattedItems,
        totalLowStockItems: formattedItems.length,
        threshold: threshold,
        outOfStockCount: formattedItems.filter(
          (item) => item.currentStock === 0
        ).length,
      },
    });
  } catch (error) {
    console.error("Low stock items error:", error);
    res.status(500).json({
      code: 500,
      message: "Error retrieving low stock items: " + error.message,
      data: null,
    });
  }
};

// Get sales overview
const getSalesOverview = async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Get sales data for the specified period
    const salesData = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate },
          status: { $ne: "CANCELLED" },
        },
      },
      {
        $group: {
          _id: null,
          totalSales: { $sum: "$totalAmount" },
          totalOrders: { $sum: 1 },
          avgOrderValue: { $avg: "$totalAmount" },
        },
      },
    ]);

    // Get previous period for comparison
    const prevStartDate = new Date(startDate);
    prevStartDate.setDate(prevStartDate.getDate() - days);
    const prevEndDate = new Date(startDate);

    const prevSalesData = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: prevStartDate, $lt: prevEndDate },
          status: { $ne: "CANCELLED" },
        },
      },
      {
        $group: {
          _id: null,
          totalSales: { $sum: "$totalAmount" },
          totalOrders: { $sum: 1 },
        },
      },
    ]);

    const currentSales = salesData[0]?.totalSales || 0;
    const previousSales = prevSalesData[0]?.totalSales || 0;
    const currentOrders = salesData[0]?.totalOrders || 0;
    const previousOrders = prevSalesData[0]?.totalOrders || 0;

    // Calculate growth rates
    const salesGrowth =
      previousSales > 0
        ? (((currentSales - previousSales) / previousSales) * 100).toFixed(2)
        : 0;

    const ordersGrowth =
      previousOrders > 0
        ? (((currentOrders - previousOrders) / previousOrders) * 100).toFixed(2)
        : 0;

    const salesOverview = {
      period: days,
      totalSales: currentSales,
      totalOrders: currentOrders,
      avgOrderValue: salesData[0]?.avgOrderValue || 0,
      salesGrowth: parseFloat(salesGrowth),
      ordersGrowth: parseFloat(ordersGrowth),
      dailyAverage: currentSales / days,
      periodStart: startDate,
      periodEnd: endDate,
    };

    res.json({
      code: 200,
      message: "Sales overview retrieved successfully",
      data: salesOverview,
    });
  } catch (error) {
    console.error("Sales overview error:", error);
    res.status(500).json({
      code: 500,
      message: "Error retrieving sales overview: " + error.message,
      data: null,
    });
  }
};

// Get annual sales data
const getAnnualSalesData = async (req, res) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year + 1, 0, 1);

    const monthlySales = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lt: endDate },
          status: { $ne: "CANCELLED" },
        },
      },
      {
        $group: {
          _id: {
            month: { $month: "$createdAt" },
            year: { $year: "$createdAt" },
          },
          sales: { $sum: "$totalAmount" },
          orders: { $sum: 1 },
        },
      },
      {
        $sort: { "_id.month": 1 },
      },
    ]);

    // Create array for all 12 months
    const months = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    const monthlyData = months.map((month, index) => {
      const monthData = monthlySales.find(
        (item) => item._id.month === index + 1
      );
      return {
        month: month,
        monthNumber: index + 1,
        sales: monthData?.sales || 0,
        orders: monthData?.orders || 0,
      };
    });

    const totalAnnualSales = monthlyData.reduce(
      (sum, month) => sum + month.sales,
      0
    );
    const totalAnnualOrders = monthlyData.reduce(
      (sum, month) => sum + month.orders,
      0
    );

    const salesData = {
      year: year,
      monthlyData: monthlyData,
      totalAnnualSales: totalAnnualSales,
      totalAnnualOrders: totalAnnualOrders,
      avgMonthlySales: totalAnnualSales / 12,
      bestMonth: monthlyData.reduce((prev, current) =>
        prev.sales > current.sales ? prev : current
      ),
      worstMonth: monthlyData.reduce((prev, current) =>
        prev.sales < current.sales ? prev : current
      ),
    };

    res.json({
      code: 200,
      message: "Annual sales data retrieved successfully",
      data: salesData,
    });
  } catch (error) {
    console.error("Annual sales error:", error);
    res.status(500).json({
      code: 500,
      message: "Error retrieving annual sales data: " + error.message,
      data: null,
    });
  }
};

// Get monthly sales trend
const getMonthlySalesTrend = async (req, res) => {
  try {
    const months = parseInt(req.query.months) || 12;
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    const salesTrend = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate },
          status: { $ne: "CANCELLED" },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          sales: { $sum: "$totalAmount" },
          orders: { $sum: 1 },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 },
      },
    ]);

    res.json({
      code: 200,
      message: "Monthly sales trend retrieved successfully",
      data: {
        trend: salesTrend,
        period: `${months} months`,
        startDate,
        endDate,
      },
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: "Error retrieving monthly sales trend: " + error.message,
      data: null,
    });
  }
};

// Get top selling items
const getTopSellingItems = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const days = parseInt(req.query.days) || 30;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const topItems = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          status: { $ne: "CANCELLED" },
        },
      },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.itemId",
          totalQuantity: { $sum: "$items.quantity" },
          totalRevenue: {
            $sum: { $multiply: ["$items.quantity", "$items.price"] },
          },
          orderCount: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "items",
          localField: "_id",
          foreignField: "_id",
          as: "itemDetails",
        },
      },
      { $unwind: "$itemDetails" },
      {
        $project: {
          itemName: "$itemDetails.name",
          category: "$itemDetails.category",
          totalQuantity: 1,
          totalRevenue: 1,
          orderCount: 1,
          avgPrice: { $divide: ["$totalRevenue", "$totalQuantity"] },
        },
      },
      { $sort: { totalQuantity: -1 } },
      { $limit: limit },
    ]);

    res.json({
      code: 200,
      message: "Top selling items retrieved successfully",
      data: {
        items: topItems,
        period: `${days} days`,
      },
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: "Error retrieving top selling items: " + error.message,
      data: null,
    });
  }
};

// Get customer analytics
const getCustomerAnalytics = async (req, res) => {
  try {
    const totalCustomers = await User.countDocuments({
      role: await mongoose.model("Role").findOne({ name: "CUSTOMER" })._id,
    });

    const activeCustomers = await Order.distinct("customer", {
      createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
    });

    const customerStats = {
      totalCustomers,
      activeCustomers: activeCustomers.length,
      inactiveCustomers: totalCustomers - activeCustomers.length,
      customerRetentionRate: (
        (activeCustomers.length / totalCustomers) *
        100
      ).toFixed(2),
    };

    res.json({
      code: 200,
      message: "Customer analytics retrieved successfully",
      data: customerStats,
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: "Error retrieving customer analytics: " + error.message,
      data: null,
    });
  }
};

// Get revenue by category
const getRevenueByCategory = async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const categoryRevenue = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          status: { $ne: "CANCELLED" },
        },
      },
      { $unwind: "$items" },
      {
        $lookup: {
          from: "items",
          localField: "items.itemId",
          foreignField: "_id",
          as: "itemDetails",
        },
      },
      { $unwind: "$itemDetails" },
      {
        $group: {
          _id: "$itemDetails.category",
          revenue: { $sum: { $multiply: ["$items.quantity", "$items.price"] } },
          quantity: { $sum: "$items.quantity" },
        },
      },
      { $sort: { revenue: -1 } },
    ]);

    res.json({
      code: 200,
      message: "Revenue by category retrieved successfully",
      data: {
        categories: categoryRevenue,
        period: `${days} days`,
      },
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: "Error retrieving revenue by category: " + error.message,
      data: null,
    });
  }
};

// Get order status distribution
const getOrderStatusDistribution = async (req, res) => {
  try {
    const statusDistribution = await Order.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          totalValue: { $sum: "$totalAmount" },
        },
      },
    ]);

    res.json({
      code: 200,
      message: "Order status distribution retrieved successfully",
      data: statusDistribution,
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: "Error retrieving order status distribution: " + error.message,
      data: null,
    });
  }
};

// Get inventory turnover
const getInventoryTurnover = async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const inventoryTurnover = await Item.aggregate([
      {
        $lookup: {
          from: "orders",
          let: { itemId: "$_id" },
          pipeline: [
            { $unwind: "$items" },
            {
              $match: {
                $expr: { $eq: ["$items.itemId", "$$itemId"] },
                createdAt: { $gte: startDate },
                status: { $ne: "CANCELLED" },
              },
            },
            {
              $group: {
                _id: null,
                soldQuantity: { $sum: "$items.quantity" },
              },
            },
          ],
          as: "salesData",
        },
      },
      {
        $project: {
          name: 1,
          category: 1,
          currentStock: "$quantity",
          soldQuantity: {
            $ifNull: [{ $arrayElemAt: ["$salesData.soldQuantity", 0] }, 0],
          },
          turnoverRate: {
            $cond: {
              if: { $gt: ["$quantity", 0] },
              then: {
                $divide: [
                  {
                    $ifNull: [
                      { $arrayElemAt: ["$salesData.soldQuantity", 0] },
                      0,
                    ],
                  },
                  "$quantity",
                ],
              },
              else: 0,
            },
          },
        },
      },
      { $sort: { turnoverRate: -1 } },
      { $limit: 20 },
    ]);

    res.json({
      code: 200,
      message: "Inventory turnover retrieved successfully",
      data: {
        items: inventoryTurnover,
        period: `${days} days`,
      },
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: "Error retrieving inventory turnover: " + error.message,
      data: null,
    });
  }
};

// Get customer dashboard stats (for customer users)
const getCustomerDashboardStats = async (req, res) => {
  try {
    const userId = req.user.userId;
    const startOfMonth = new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      1
    );

    // Get customer's order statistics
    const totalOrders = await Order.countDocuments({ customer: userId });
    const monthlyOrders = await Order.countDocuments({
      customer: userId,
      createdAt: { $gte: startOfMonth },
    });

    const totalSpent = await Order.aggregate([
      {
        $match: {
          customer: new mongoose.Types.ObjectId(userId),
          status: { $ne: "CANCELLED" },
        },
      },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);

    const monthlySpent = await Order.aggregate([
      {
        $match: {
          customer: new mongoose.Types.ObjectId(userId),
          createdAt: { $gte: startOfMonth },
          status: { $ne: "CANCELLED" },
        },
      },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);

    const pendingOrders = await Order.countDocuments({
      userId,
      status: "PENDING",
    });

    const stats = {
      totalOrders,
      monthlyOrders,
      totalSpent: totalSpent[0]?.total || 0,
      monthlySpent: monthlySpent[0]?.total || 0,
      pendingOrders,
      avgOrderValue:
        totalOrders > 0 ? (totalSpent[0]?.total || 0) / totalOrders : 0,
    };

    res.json({
      code: 200,
      message: "Customer dashboard stats retrieved successfully",
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: "Error retrieving customer dashboard stats: " + error.message,
      data: null,
    });
  }
};

module.exports = {
  getDashboardStats,
  getRecentOrders,
  getLowStockItems,
  getSalesOverview,
  getAnnualSalesData,
  getMonthlySalesTrend,
  getTopSellingItems,
  getCustomerAnalytics,
  getRevenueByCategory,
  getOrderStatusDistribution,
  getInventoryTurnover,
  getCustomerDashboardStats,
};

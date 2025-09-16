const express = require("express");
const cors = require("cors");
require("dotenv").config();

console.log("🚀 Starting PharmaCare Backend Server...");

const app = express();
const port = process.env.PORT || 8081;

// Basic middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

console.log("✅ Basic middlewares configured");

// Import database connection
try {
  console.log("🔍 Importing database connection...");
  const { connectDB } = require("./config/db");
  console.log("✅ Database connection imported");

  // Connect to database
  connectDB();
  console.log("✅ Database connection initiated");
} catch (error) {
  console.error("❌ Database connection error:", error.message);
}

// Import models to register them
try {
  console.log("🔍 Importing models...");
  require("./models/User");
  require("./models/Order");
  require("./models/OrderItems");
  require("./models/ShippingAddress");
  require("./models/Role");
  require("./models/Item");
  console.log("✅ Models imported and registered");
} catch (error) {
  console.error("❌ Model import error:", error.message);
}

// Basic route for testing
app.get("/", (req, res) => {
  res.json({
    message: "🏥 PharmaCare Backend Server is running!",
    timestamp: new Date().toISOString(),
  });
});

app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Server is healthy",
    timestamp: new Date().toISOString(),
  });
});

// Import and use routes one by one with error handling
console.log("🔍 Loading routes...");

// Auth routes
try {
  console.log("🔍 Loading auth routes...");
  const authRouter = require("./routes/auth");
  console.log("✅ Auth routes imported successfully");
  app.use("/api/v1/auth", authRouter);
  console.log("✅ Auth routes mounted at /api/v1/auth");
} catch (error) {
  console.error("❌ Auth routes error:", error.message);
  console.error("Stack:", error.stack);
}

// Dashboard routes
try {
  console.log("🔍 Loading dashboard routes...");
  const dashboardRouter = require("./routes/dashboard");
  console.log("✅ Dashboard routes imported successfully");
  app.use("/api/v1/dashboard", dashboardRouter);
  console.log("✅ Dashboard routes mounted at /api/v1/dashboard");
} catch (error) {
  console.error("❌ Dashboard routes error:", error.message);
  // Continue without dashboard routes for now
}

// Item routes
try {
  console.log("🔍 Loading item routes...");
  const itemRouter = require("./routes/item");
  console.log("✅ Item routes imported successfully");
  app.use("/api/v1/item", itemRouter);
  console.log("✅ Item routes mounted at /api/v1/item");
} catch (error) {
  console.error("❌ Item routes error:", error.message);
  // Continue without item routes for now
}

// Order routes
try {
  console.log("🔍 Loading order routes...");
  const orderRouter = require("./routes/order");
  console.log("✅ Order routes imported successfully");
  app.use("/api/v1/order", orderRouter);
  console.log("✅ Order routes mounted at /api/v1/order");
} catch (error) {
  console.error("❌ Order routes error:", error.message);
  // Continue without order routes for now
}

// User routes
try {
  console.log("🔍 Loading user routes...");
  const userRouter = require("./routes/user");
  console.log("✅ User routes imported successfully");
  app.use("/api/v1/user", userRouter);
  console.log("✅ User routes mounted at /api/v1/user");
} catch (error) {
  console.error("❌ User routes error:", error.message);
  // Continue without user routes for now
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Global Error:", err);
  res.status(500).json({
    code: 500,
    message: "Internal server error",
    data: process.env.NODE_ENV === "development" ? err.message : null,
  });
});

// 404 handler - fix the path error
app.use((req, res) => {
  res.status(404).json({
    code: 404,
    message: "Route not found",
    data: {
      requestedUrl: req.originalUrl,
      method: req.method,
    },
  });
});

// Start server
const server = app.listen(port, () => {
  console.log("🚀 ===============================================");
  console.log(`🏥 PharmaCare Backend Server Started!`);
  console.log(`📱 Port: ${port}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`🔗 URL: http://localhost:${port}`);
  console.log(`💚 Health: http://localhost:${port}/health`);
  console.log("🚀 ===============================================");
});

// Export for testing
module.exports = app;

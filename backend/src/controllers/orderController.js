const Order = require("../models/Order");
const OrderItems = require("../models/OrderItems");
const ShippingAddress = require("../models/ShippingAddress");

// Create a new order
const createOrder = async (req, res) => {
  try {
    const { orderDetailsSaves, requestShippingAddressSave, totalAmount } = req.body;
    const userId = req.user.userId;
    const orderItems = orderDetailsSaves;
    const shippingAddress = requestShippingAddressSave;

    if (!shippingAddress || !shippingAddress.postalCode) {
      return res.status(400).json({
        code: 400,
        message: "Invalid shipping address: postalCode is required",
        data: null,
      });
    }

    // Create shipping address document
    const newShippingAddress = new ShippingAddress(shippingAddress);
    await newShippingAddress.save();

    // Create order document first
    const order = new Order({
      customer: userId,
      orderDate: new Date(),
      status: "PENDING",
      totalAmount,
      shippingAddress: newShippingAddress._id,
    });

    await order.save();

    // Create order items documents with order reference
    console.log("Creating order items for order:", order._id);
    console.log("Order items data:", orderItems);
    const orderItemsDocs = await Promise.all(
      orderItems.map(async (item) => {
        console.log("Creating order item:", item);
        const orderItem = new OrderItems({
          amount: item.amount,
          itemName: item.itemName,
          quantity: item.quantity,
          order: order._id,
          item: item.itemId,
        });
        const savedItem = await orderItem.save();
        console.log("Saved order item:", savedItem._id);
        return savedItem;
      })
    );
    console.log("Order items docs created:", orderItemsDocs.length);

    // Update order with orderItems references
    order.orderItems = orderItemsDocs.map((item) => item._id);
    console.log("Order orderItems set to:", order.orderItems);
    await order.save();
    console.log("Order saved with orderItems");

    res.status(201).json({
      code: 201,
      message: "Order created successfully",
      data: order,
    });
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({
      code: 500,
      message: "Error creating order: " + error.message,
      data: null,
    });
  }
};

// Get all orders with pagination
const getAllOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const size = parseInt(req.query.size) || 10;

    const totalElements = await Order.countDocuments();
    const totalPages = Math.ceil(totalElements / size);

    const orders = await Order.find()
      .populate("customer", "firstName lastName email phone _id")
      .populate("orderItems")
      .populate("shippingAddress")
      .skip((page - 1) * size)
      .limit(size)
      .sort({ orderDate: -1 });

    res.json({
      code: 200,
      message: "Orders fetched successfully",
      data: {
        content: orders,
        totalElements,
        totalPages,
        currentPage: page,
        size,
      },
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: "Error fetching orders: " + error.message,
      data: null,
    });
  }
};

// Get order by ID
const getOrderById = async (req, res) => {
  try {
    const orderId = req.params.id;

    const order = await Order.findById(orderId)
      .populate("customer", "firstName lastName email phone _id")
      .populate("orderItems")
      .populate("shippingAddress");

    if (!order) {
      return res.status(404).json({
        code: 404,
        message: "Order not found",
        data: null,
      });
    }

    res.json({
      code: 200,
      message: "Order fetched successfully",
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: "Error fetching order: " + error.message,
      data: null,
    });
  }
};

// Get orders for logged-in user
const getMyOrders = async (req, res) => {
  try {
    const userId = req.user.userId;

    const orders = await Order.find({ customer: userId })
      .populate("customer", "firstName lastName email phone _id")
      .populate("orderItems")
      .populate("shippingAddress")
      .sort({ orderDate: -1 });

    res.json({
      code: 200,
      message: "User orders fetched successfully",
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: "Error fetching user orders: " + error.message,
      data: null,
    });
  }
};

const changeOrderStatus = async (req, res) => {
  try {
    const orderId = req.params.id;
    let status = req.body;

    // If status is a string wrapped in quotes, remove them
    if (typeof status === "string") {
      status = status.trim();
      if (status.startsWith('"') && status.endsWith('"')) {
        status = status.slice(1, -1);
      }
    }

    if (!["PENDING", "PROCESSING", "CANCELLED"].includes(status)) {
      return res.status(400).json({
        code: 400,
        message: "Invalid status value",
        data: null,
      });
    }

    const order = await Order.findByIdAndUpdate(
      orderId,
      { status },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({
        code: 404,
        message: "Order not found",
        data: null,
      });
    }

    res.json({
      code: 200,
      message: "Order status updated successfully",
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: "Error updating order status: " + error.message,
      data: null,
    });
  }
};

// Cancel order (set status to CANCELLED)
const cancelOrder = async (req, res) => {
  try {
    const orderId = req.params.id;

    const order = await Order.findByIdAndUpdate(
      orderId,
      { status: "CANCELLED" },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({
        code: 404,
        message: "Order not found",
        data: null,
      });
    }

    res.json({
      code: 200,
      message: "Order cancelled successfully",
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: "Error cancelling order: " + error.message,
      data: null,
    });
  }
};

// Track order (return status and basic info)
const trackOrder = async (req, res) => {
  try {
    const orderId = req.params.id;

    const order = await Order.findById(orderId).select("status orderDate");

    if (!order) {
      return res.status(404).json({
        code: 404,
        message: "Order not found",
        data: null,
      });
    }

    res.json({
      code: 200,
      message: "Order tracking info fetched successfully",
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: "Error tracking order: " + error.message,
      data: null,
    });
  }
};

// Fix order items for existing orders (temporary fix for orders created before model fix)
const fixOrderItems = async (req, res) => {
  try {
    const orderId = req.params.id;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        code: 404,
        message: "Order not found",
        data: null,
      });
    }

    // Find orderItems for this order
    const orderItems = await OrderItems.find({ order: orderId });

    if (orderItems.length > 0) {
      order.orderItems = orderItems.map((item) => item._id);
      await order.save();
      console.log("Fixed order items for order:", orderId, "Items:", order.orderItems);
    }

    res.json({
      code: 200,
      message: "Order items fixed",
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: "Error fixing order items: " + error.message,
      data: null,
    });
  }
};

// Export all functions
module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
  getMyOrders,
  changeOrderStatus,
  cancelOrder,
  trackOrder,
};

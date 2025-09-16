const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  orderDate: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ["PENDING", "PROCESSING", "CANCELLED"], 
    required: true,
  },
  totalAmount: {
    type: Number,
    required: true,
  },
  orderItems: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrderItems",
    },
  ],
  shippingAddress: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "ShippingAddress",
    required: true,
  },
});

const Order = mongoose.model("Order", orderSchema);

module.exports = Order;

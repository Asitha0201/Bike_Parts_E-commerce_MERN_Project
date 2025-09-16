const mongoose = require("mongoose");

const orderItemsSchema = new mongoose.Schema({
  amount: {
    type: Number,
    required: true,
  },
  itemName: {
    type: String,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
  },
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Order",
    required: true,
  },
  item: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Item",
    required: true,
  },
});

const OrderItems = mongoose.model("OrderItemsOld", orderItemsSchema);

module.exports = OrderItems;

const mongoose = require("mongoose");
const itemSchema = new mongoose.Schema({
  itemName: {
    type: String,
    required: true,
  },
  activeState: {
    type: Boolean,
    default: false,
  },
  stockQuantity: {
    type: Number,
    required: true,
  },
  itemPrice: {
    type: Number,
    required: true,
  },
  imageUrl: {
    type: String,
    required: true,
    maxlength: 500,
  },
  orderItems: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrderItems",
    },
  ],
});

const Item = mongoose.model("Item", itemSchema);

module.exports = Item;

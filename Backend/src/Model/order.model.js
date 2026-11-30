const mongoose = require("mongoose");

const lineSchema = new mongoose.Schema({
  product: { type: mongoose.Types.ObjectId, ref: "Product", required: true },
  title: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, min: 1, required: true },
}, { _id: false });

const OrderSchema = new mongoose.Schema({
  user: { type: mongoose.Types.ObjectId, ref: "User", required: true },
  items: { type: [lineSchema], default: undefined },
  OrderItems: { type: mongoose.Types.ObjectId, ref: "Product" },
  orderItems: { type: mongoose.Types.ObjectId, ref: "Product" },
  shippingAddress: {
    country: { type: String, required: true },
    city: { type: String, required: true },
    address1: { type: String, required: true },
    address2: String,
    zipCode: { type: String, required: true },
    addressType: { type: String, required: true },
  },
  totalAmount: { type: Number, required: true },
  orderStatus: {
    type: String,
    enum: ["Processing", "Shipped", "Delivered", "Cancelled"],
    default: "Processing",
  },
  deliveredAt: Date,
}, { timestamps: true });

OrderSchema.index({ user: 1, createdAt: -1 });
module.exports = mongoose.model("Order", OrderSchema);

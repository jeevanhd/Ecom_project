const mongoose = require("mongoose");

const cartSchema = new mongoose.Schema({
  productId: { type: mongoose.Types.ObjectId, ref: "Product", required: true },
  quantity: { type: Number, required: true, min: 1 },
  userId: { type: mongoose.Types.ObjectId, ref: "User", required: true },
});

cartSchema.index({ userId: 1, productId: 1 }, { unique: true });
module.exports = mongoose.model("Cart", cartSchema);

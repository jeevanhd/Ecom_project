const mongoose = require("mongoose");
const User = require("../Model/user.model.js");
const Cart = require("../Model/cart.model.js");
const Product = require("../Model/Product.model.js");
const Order = require("../Model/order.model.js");

function reject(status, message) {
  throw Object.assign(new Error(message), { status });
}

async function createOrderController(req, res, next) {
  const { addressId, items } = req.body;
  if (!mongoose.isObjectIdOrHexString(addressId) || !Array.isArray(items) || !items.length || items.length > 100
    || items.some((item) => !item || !mongoose.isObjectIdOrHexString(item.id)
      || !Number.isSafeInteger(item.quantity) || item.quantity < 1 || !Number.isFinite(item.price))
    || new Set(items.map((item) => item.id.toLowerCase())).size !== items.length) {
    return res.status(400).json({ message: "Choose a delivery address and review the items in your bag." });
  }

  try {
    const order = await mongoose.connection.transaction(async (session) => {
      const user = await User.findById(req.UserId).select("address").session(session);
      const address = user?.address.id(addressId);
      if (!address) reject(404, "Saved delivery address not found.");

      const cartLines = await Cart.find({ userId: req.UserId, _id: { $in: items.map((item) => item.id) } }).session(session);
      if (cartLines.length !== items.length) reject(409, "Your bag changed. Go back to review it.");

      const reviewed = new Map(items.map((item) => [item.id.toLowerCase(), item]));
      const lines = [];
      for (const line of cartLines) {
        const requested = reviewed.get(line.id);
        if (line.quantity !== requested.quantity) reject(409, "Your bag changed. Go back to review it.");
        const product = await Product.findOneAndUpdate({
          _id: line.productId, quantity: { $gte: line.quantity }, discountedPrice: requested.price,
        }, { $inc: { quantity: -line.quantity } }, { session });
        if (!product) reject(409, "Price or availability changed. Go back to review your bag.");
        lines.push({ product: product._id, title: product.title, price: product.discountedPrice, quantity: line.quantity });
      }

      const totalAmount = lines.reduce((total, line) => total + Math.round(line.price * 100) * line.quantity, 0) / 100;
      const saved = new Order({ user: req.UserId, items: lines, shippingAddress: address.toObject(), totalAmount });
      await saved.save({ session });
      await Cart.deleteMany({ _id: { $in: cartLines.map((line) => line._id) }, userId: req.UserId }, { session });
      return saved;
    });
    res.status(201).json({ id: order.id });
  } catch (error) {
    next(error);
  }
}

function presentOrder(order) {
  const items = order.items?.map((line) => ({
    productId: { _id: line.product, title: line.title, discountedPrice: line.price },
    quantity: line.quantity,
  }));
  const legacy = order.orderItems || order.OrderItems;
  return {
    id: order.id, date: order.createdAt, status: order.orderStatus, total: order.totalAmount,
    items: items || (legacy ? [{ productId: { _id: legacy._id, title: legacy.title, discountedPrice: order.totalAmount }, quantity: 1 }] : []),
  };
}

async function getUserOrderController(req, res, next) {
  try {
    const orders = await Order.find({ user: req.UserId }).sort({ createdAt: -1 }).populate("orderItems OrderItems", "title");
    res.json({ orders: orders.map(presentOrder) });
  } catch (error) {
    next(error);
  }
}

async function cancelOrderController(req, res, next) {
  const { orderId } = req.query;
  if (!mongoose.isObjectIdOrHexString(orderId)) return res.status(400).json({ message: "Invalid order." });
  try {
    await mongoose.connection.transaction(async (session) => {
      const order = await Order.findOneAndUpdate({ _id: orderId, user: req.UserId, orderStatus: "Processing" },
        { $set: { orderStatus: "Cancelled" } }, { session });
      if (!order) reject(404, "No cancellable order was found.");
      for (const item of order.items || []) {
        await Product.updateOne({ _id: item.product }, { $inc: { quantity: item.quantity } }, { session });
      }
    });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

module.exports = { createOrderController, getUserOrderController, cancelOrderController };

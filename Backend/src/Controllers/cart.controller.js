const { isObjectIdOrHexString } = require("mongoose");
const Cart = require("../Model/cart.model.js");
const Product = require("../Model/Product.model.js");

function updateQuantity(increment) {
  return async (req, res, next) => {
    const { productId, quantity } = req.body;
    if (!isObjectIdOrHexString(productId) || !Number.isSafeInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: "Choose a valid product and quantity." });
    }
    try {
      const product = await Product.findById(productId).select("quantity");
      if (!product) return res.status(404).json({ message: "Product not found." });
      const stockError = () => res.status(409).json({ message: "The requested quantity exceeds available stock." });
      if (quantity > product.quantity) return stockError();

      const key = { userId: req.UserId, productId };
      if (!increment) {
        const data = await Cart.findOneAndUpdate(key, { $set: { quantity } }, { new: true });
        if (!data) return res.status(404).json({ message: "Product is no longer in your bag." });
        return res.json({ data });
      }

      const filter = { ...key, quantity: { $lte: product.quantity - quantity } };
      let data = await Cart.findOneAndUpdate(filter, { $inc: { quantity } }, { new: true });
      if (data) return res.json({ data });
      try {
        data = await Cart.create({ ...key, quantity });
        return res.status(201).json({ data });
      } catch (error) {
        if (error.code !== 11000) throw error;
        data = await Cart.findOneAndUpdate(filter, { $inc: { quantity } }, { new: true });
        if (data) return res.json({ data });
        return stockError();
      }
    } catch (error) {
      next(error);
    }
  };
}

async function getCartProductController(req, res, next) {
  try {
    const cartData = await Cart.find({ userId: req.UserId }).populate("productId", "-userEmail");
    res.json({ cartData: cartData.filter((item) => item.productId) });
  } catch (error) {
    next(error);
  }
}

async function deleteCartProductController(req, res, next) {
  const productId = req.query.id;
  if (!isObjectIdOrHexString(productId)) return res.status(400).json({ message: "Invalid product." });
  try {
    await Cart.deleteOne({ productId, userId: req.UserId });
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
}

module.exports = { addToCartController: updateQuantity(true), changeQuantityController: updateQuantity(false), getCartProductController, deleteCartProductController };

const { isObjectIdOrHexString } = require("mongoose");
const cloudinary = require("../utilities/cloudinary.js");
const Product = require("../Model/Product.model.js");

async function getProductDataController(req, res, next) {
  try {
    const data = await Product.find().select("-userEmail");
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

async function getSingleProductDocumentController(req, res, next) {
  const { id } = req.query;
  if (!isObjectIdOrHexString(id)) return res.status(400).json({ message: "Invalid product." });
  try {
    const data = await Product.findById(id).select("-userEmail");
    if (!data) return res.status(404).json({ message: "Product not found." });
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

function saveProduct(update) {
  return async (req, res, next) => {
    const { title, description, category } = req.body;
    const originalPrice = Number(req.body.originalPrice);
    const discountedPrice = Number(req.body.discountedPrice);
    const rating = Number(req.body.rating);
    const quantity = Number(req.body.quantity);
    if (typeof title !== "string" || !title.trim() || title.length > 120
      || typeof description !== "string" || !description.trim() || description.length > 3000
      || !["male", "female", "kids"].includes(category) || !Number.isSafeInteger(quantity) || quantity < 0
      || !Number.isFinite(rating) || rating < 0 || rating > 5 || !Number.isFinite(originalPrice)
      || !Number.isFinite(discountedPrice) || discountedPrice <= 0 || originalPrice < discountedPrice) {
      return res.status(400).json({ message: "Enter valid details, prices, rating and stock." });
    }

    const { id } = req.query;
    if (update && !isObjectIdOrHexString(id)) return res.status(400).json({ message: "Invalid product." });
    const uploaded = [];
    try {
      const changes = { title: title.trim(), description: description.trim(), category, originalPrice, discountedPrice, rating, quantity };
      for (const file of req.files || []) {
        const image = await new Promise((resolve, reject) => {
          cloudinary.uploader.upload_stream({ folder: "ecomart", resource_type: "image" },
            (error, result) => error ? reject(error) : resolve(result)).end(file.buffer);
        });
        uploaded.push(image);
      }
      if (uploaded.length) changes.images = uploaded.map((image) => image.secure_url);
      const data = update
        ? await Product.findByIdAndUpdate(id, changes, { new: true, runValidators: true })
        : await Product.create({ ...changes, userEmail: req.userEmailAddress, images: changes.images || [] });
      if (!data) {
        await Promise.allSettled(uploaded.map((image) => cloudinary.uploader.destroy(image.public_id)));
        return res.status(404).json({ message: "Product not found." });
      }
      res.status(update ? 200 : 201).json({ id: data.id });
    } catch (error) {
      await Promise.allSettled(uploaded.map((image) => cloudinary.uploader.destroy(image.public_id)));
      next(error);
    }
  };
}

async function deleteSingleProductController(req, res, next) {
  try {
    const { id } = req.query;
    if (!isObjectIdOrHexString(id)) return res.status(400).json({ message: "Invalid product." });
    const product = await Product.findByIdAndDelete(id);
    if (!product) return res.status(404).json({ message: "Product not found." });
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getProductDataController, getSingleProductDocumentController, deleteSingleProductController,
  createProductController: saveProduct(false), updateProductController: saveProduct(true),
};

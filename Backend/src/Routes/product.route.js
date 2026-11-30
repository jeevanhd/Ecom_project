const router = require("express").Router();
const upload = require("../Middlewares/multer.js");
const verifyUser = require("../Middlewares/jwt-verify.js");
const requireAdmin = require("../Middlewares/require-admin.js");
const {
  createProductController, getProductDataController, updateProductController,
  getSingleProductDocumentController, deleteSingleProductController,
} = require("../Controllers/product.controller.js");

router.get("/get-products", getProductDataController);
router.get("/get-single", getSingleProductDocumentController);
router.post("/create-product", verifyUser, requireAdmin, upload.array("files"), createProductController);
router.put("/update-product", verifyUser, requireAdmin, upload.array("files"), updateProductController);
router.delete("/", verifyUser, requireAdmin, deleteSingleProductController);

module.exports = router;

const router = require("express").Router();
const multer = require("multer");
const verifyUser = require("../Middlewares/jwt-verify.js");
const { signup, login, getUserData, AddAddressController, GetAddressController, DeleteAddController } = require("../Controllers/user.controller.js");

const signupFields = multer({ limits: { fields: 4, files: 1, fileSize: 5 * 1024 * 1024 } }).single("file");
router.post(["/signup", "/create-user"], signupFields, signup);
router.post("/login", login);
router.get("/user-data", verifyUser, getUserData);
router.get("/get-address", verifyUser, GetAddressController);
router.post("/add-address", verifyUser, AddAddressController);
router.delete("/user-data/:id", verifyUser, DeleteAddController);

module.exports = router;

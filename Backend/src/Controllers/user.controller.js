const User = require("../Model/user.model.js");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const { isObjectIdOrHexString } = require("mongoose");

const publicProfile = "Name email role address avatar";

async function signup(req, res, next) {
  const { name, Name, email, password } = req.body;
  const customerName = typeof (name || Name) === "string" ? (name || Name).trim() : "";
  if (!customerName || customerName.length > 100 || typeof email !== "string"
    || email.length > 254 || !/^\S+@\S+\.\S+$/.test(email)
    || typeof password !== "string" || password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ message: "Enter a name, a valid email and a password of at least 8 characters and at most 72 bytes." });
  }
  try {
    await User.create({
      Name: customerName,
      email: email.trim().toLowerCase(),
      password: await bcrypt.hash(password, 10),
    });
    res.status(201).json({ message: "Account created. You can sign in now." });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "An account already uses this email." });
    next(error);
  }
}

async function login(req, res, next) {
  const { email, password } = req.body;
  if (typeof email !== "string" || typeof password !== "string" || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ message: "Enter your email and password." });
  }
  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() }).collation({ locale: "en", strength: 2 });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Email or password is incorrect." });
    }
    const token = jwt.sign({ id: user.id, email: user.email }, process.env.SECRET_KEY, { expiresIn: "8h" });
    res.json({ token, success: true });
  } catch (error) {
    next(error);
  }
}

async function getUserData(req, res, next) {
  try {
    const data = await User.findById(req.UserId).select(publicProfile);
    if (!data) return res.status(404).json({ message: "Account not found." });
    res.json({ data });
  } catch (error) {
    next(error);
  }
}

async function AddAddressController(req, res, next) {
  const { city, country, address1, address2 = "", zipCode, addressType } = req.body;
  const required = [city, country, address1, addressType];
  if (required.some((field) => typeof field !== "string" || !field.trim() || field.length > 200)
    || typeof address2 !== "string" || address2.length > 200 || !/^[0-9]{4,10}$/.test(zipCode)) {
    return res.status(400).json({ message: "Enter a complete delivery address and a valid postal code." });
  }
  try {
    const user = await User.findByIdAndUpdate(req.UserId, {
      $push: { address: { city: city.trim(), country: country.trim(), address1: address1.trim(), address2: address2.trim(), zipCode, addressType: addressType.trim() } },
    });
    if (!user) return res.status(404).json({ message: "Account not found." });
    res.status(201).json({ message: "Address saved." });
  } catch (error) {
    next(error);
  }
}

async function GetAddressController(req, res, next) {
  try {
    const userInfo = await User.findById(req.UserId).select("address");
    if (!userInfo) return res.status(404).json({ message: "Account not found." });
    res.json({ userInfo });
  } catch (error) {
    next(error);
  }
}

async function DeleteAddController(req, res, next) {
  if (!isObjectIdOrHexString(req.params.id)) return res.status(400).json({ message: "Invalid address." });
  try {
    const user = await User.findOneAndUpdate({ _id: req.UserId, "address._id": req.params.id }, { $pull: { address: { _id: req.params.id } } });
    if (!user) return res.status(404).json({ message: "Address not found." });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

module.exports = { signup, login, getUserData, AddAddressController, GetAddressController, DeleteAddController };

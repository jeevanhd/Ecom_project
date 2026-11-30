const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    Name: { type: String, required: [true, "Please Enter the Name..."] },
    email: {
      type: String,
      required: [true, "Please Enter Email.. "],
      unique: [true, "Please enter Unique Email Address"],
    },
    password: {
      type: String,
      required: [true, "Please enter the password..."],
    },
    address: [
      {
        country: { type: String },
        city: { type: String },
        address1: { type: String },
        address2: { type: String },
        zipCode: { type: String },
        addressType: { type: String },
      },
    ],
    role: { type: String, default: "user" },
    avatar: {
      url: { type: String },
      public_id: { type: String },
    },
    resetPasswordToken: String,
    resetPasswordTime: Date,
  },
  { versionKey: false }
);

const UserModel = mongoose.model("User", userSchema);

module.exports = UserModel;

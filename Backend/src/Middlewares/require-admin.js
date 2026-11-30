const User = require("../Model/user.model.js");

module.exports = async (req, res, next) => {
  try {
    if (!(await User.exists({ _id: req.UserId, role: "admin" }))) {
      return res.status(403).json({ message: "Catalogue management requires an admin account." });
    }
    next();
  } catch (error) {
    next(error);
  }
};

const mongoose = require("mongoose");

module.exports = () => mongoose.connect(process.env.DB_URL, { serverSelectionTimeoutMS: 8000 });

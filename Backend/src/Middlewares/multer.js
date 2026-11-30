const multer = require("multer");

module.exports = multer({
  limits: { fileSize: 5 * 1024 * 1024, files: 3, fields: 8 },
  fileFilter(req, file, callback) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      return callback(Object.assign(new Error("Upload JPEG, PNG or WebP images."), { status: 400 }));
    }
    callback(null, true);
  },
});

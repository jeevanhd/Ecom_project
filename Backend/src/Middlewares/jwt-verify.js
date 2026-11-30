const jwt = require("jsonwebtoken");
const { isObjectIdOrHexString } = require("mongoose");

module.exports = (req, res, next) => {
  const header = req.get("Authorization");
  const token = header?.match(/^Bearer (\S+)$/i)?.[1] || req.query.token;
  try {
    const claims = jwt.verify(token, process.env.SECRET_KEY, { algorithms: ["HS256"] });
    if (!isObjectIdOrHexString(claims.id)) throw new Error("Invalid account");
    req.UserId = claims.id;
    req.userEmailAddress = claims.email;
    next();
  } catch {
    res.status(401).json({ message: "Please sign in again." });
  }
};

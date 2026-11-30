require("dotenv").config();

const connectDatabase = require("./DB/database.js");
const app = require("./app.js");
const Cart = require("./Model/cart.model.js");
const Order = require("./Model/order.model.js");
const User = require("./Model/user.model.js");

async function start() {
  if (!process.env.DB_URL || (process.env.SECRET_KEY || "").length < 32) {
    throw new Error("Set DB_URL and a SECRET_KEY of at least 32 characters in Backend/.env.");
  }
  await connectDatabase();
  await Promise.all([Cart.init(), Order.init(), User.init()]);
  const port = process.env.PORT || 8080;
  app.listen(port, () => console.log(`EcoMart API listening on port ${port}`));
}

start().catch((error) => {
  console.error(error.message);
  process.exit(1);
});

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "100kb" }));
app.use(cors({ origin: (process.env.FRONTEND_ORIGIN || "http://localhost:5173").split(",").map((origin) => origin.trim()) }));

app.get("/", (req, res) => res.send("EcoMart API"));
app.get("/health", (req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ status: ready ? "ok" : "unavailable" });
});

app.use("/user", require("./Routes/user.route.js"));
app.use("/product", require("./Routes/product.route.js"));
app.use("/cart", require("./Routes/cart.router.js"));
app.use("/order", require("./Routes/order.route.js"));
app.use("/payment", (req, res) => res.status(503).json({ message: "Online payment is unavailable. Checkout uses cash on delivery." }));

app.use((req, res) => res.status(404).json({ message: "Route not found" }));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = error.status || (error.name === "CastError" || error.name === "ValidationError" || error.name === "MulterError" ? 400 : 500);
  if (status >= 500) console.error(error.name, error.code || "");
  res.status(status).json({ message: status >= 500 ? "The request could not be completed." : error.message });
});

module.exports = app;

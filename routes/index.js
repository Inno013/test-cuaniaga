const express = require("express");
const router = express.Router();

const authRoute = require("./authRoute");
router.use("/auth", authRoute);

const productRouter = require("./productRoute");
router.use("/products", productRouter);

const orderRouter = require("./orderRoute");
router.use("/orders", orderRouter);

module.exports = router;

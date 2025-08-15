const express = require("express");
const router = express.Router();

const orderController = require("../controllers/orderController");
const { requireAdmin } = require("../middleware/auth");

// Customer routes
router.post("/", orderController.createOrder);
router.get("/my-orders", orderController.getMyOrders);
router.get("/:id", orderController.getOrderById);
router.patch("/:id/cancel", orderController.cancelOrder);

// Admin only routes
router.get("/", requireAdmin, orderController.getAllOrders);
router.patch("/:id/status", requireAdmin, orderController.updateOrderStatus);

module.exports = router;

const express = require("express");
const router = express.Router();

const productController = require("../controllers/productController");
const { requireAdmin } = require("../middleware/auth");

// Public routes (untuk customer)
router.get("/", productController.getAllProducts);
router.get("/:id", productController.getProductById);

// Admin only routes
router.post("/", requireAdmin, productController.createProduct);
router.put("/:id", requireAdmin, productController.updateProduct);
router.delete("/:id", requireAdmin, productController.deleteProduct);
router.patch(
  "/:id/toggle-status",
  requireAdmin,
  productController.toggleProductStatus
);

module.exports = router;

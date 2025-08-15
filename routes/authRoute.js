const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const { requireAdmin } = require("../middleware/auth");

router.get("/users", authController.getAllUsers);
router.get("/:id?", authController.getUserAuthData);

router.post("/login", authController.login);
router.post("/register", authController.register);
router.post("/refresh-token", authController.refresh);
router.post("/logout", authController.logout);

router.put("/update", authController.updateUser);

router.delete(
  "/toggle-user-status/:id",
  requireAdmin,
  authController.toggleUserStatus
);

module.exports = router;

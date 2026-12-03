const express = require("express");
const {
  createOrder,
  getAllOrders,
  updateOrderStatus,
  getMyOrders,
} = require("../controllers/ordercontroller");
const middleware = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/", middleware.protect, createOrder);
router.get("/my", middleware.protect, getMyOrders);
router.get("/", middleware.protect, getAllOrders);
router.patch("/:id/status",middleware.protect, updateOrderStatus);

module.exports = router;
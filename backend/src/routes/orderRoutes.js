
const express = require("express");
const router = express.Router();

const orderController = require("../controllers/orderController");
const { verifyToken, authorizeAdmin } = require("../middlewares/authMiddleware");
const { verifyCustomerToken } = require("../middlewares/customerAuthMiddleware");

// GET /api/orders/my (Khách hàng xem đơn của chính mình)
router.get("/my", verifyCustomerToken, orderController.getMyOrders);

// POST /api/orders/track (Tra cứu đơn hàng theo mã đơn + SĐT)
router.post("/track", orderController.trackOrder);

// Các route quản lý đơn hàng bên dưới chỉ dành cho Admin
router.use(verifyToken, authorizeAdmin);

// GET /api/orders
router.get("/", orderController.getAllOrders);

// GET /api/orders/code/:orderCode
router.get("/code/:orderCode", orderController.getOrderByCode);

// GET /api/orders/:id
router.get("/:id", orderController.getOrderById);

// POST /api/orders
router.post("/", orderController.createOrder);

// PUT /api/orders/:id
router.put("/:id", orderController.updateOrder);

// DELETE /api/orders/:id
router.delete("/:id", orderController.deleteOrder);

module.exports = router;

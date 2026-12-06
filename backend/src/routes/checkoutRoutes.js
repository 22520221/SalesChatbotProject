const express = require("express");
const router = express.Router();

const checkoutController = require("../controllers/checkoutController");

const {
    verifyCustomerToken
} = require("../middlewares/customerAuthMiddleware");

// Yêu cầu đăng nhập tài khoản khách hàng
router.use(verifyCustomerToken);

// POST /api/checkout
// Tạo đơn hàng
router.post("/", checkoutController.createCheckout);

// GET /api/checkout/:id
// Lấy thông tin thanh toán
router.get("/:id", checkoutController.getCheckoutById);

// POST /api/checkout/:id/pay
// Xác nhận thanh toán mô phỏng
router.post("/:id/pay", checkoutController.simulatePayment);

module.exports = router;
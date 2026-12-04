const express = require("express");
const router = express.Router();

const customerAuthController = require(
    "../controllers/customerAuthController"
);

const { verifyCustomerToken } = require(
    "../middlewares/customerAuthMiddleware"
);

// POST: Đăng ký tài khoản khách hàng
router.post("/register", customerAuthController.register);

// POST: Đăng nhập tài khoản khách hàng
router.post("/login", customerAuthController.login);

// GET: Lấy thông tin khách hàng đang đăng nhập
router.get(
    "/me",
    verifyCustomerToken,
    customerAuthController.getMe
    
);
// Cập nhật thông tin cá nhân
router.put(
    "/me",
    verifyCustomerToken,
    customerAuthController.updateMe
);

module.exports = router;
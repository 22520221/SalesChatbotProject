
const express = require("express");
const router = express.Router();

const customerAuthController = require("../controllers/customerAuthController");

// POST: Đăng ký tài khoản khách hàng
router.post("/register", customerAuthController.register);

// POST: Đăng nhập tài khoản khách hàng
router.post("/login", customerAuthController.login);

module.exports = router;

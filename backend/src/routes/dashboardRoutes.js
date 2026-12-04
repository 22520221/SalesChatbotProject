const express = require("express");
const router = express.Router();

const dashboardController = require("../controllers/dashboardController");

const {
    verifyToken,
    authorizeAdmin
} = require("../middlewares/authMiddleware");

// GET: Lấy thống kê Dashboard dành cho Admin
router.get(
    "/stats",
    verifyToken,
    authorizeAdmin,
    dashboardController.getDashboardStats
);

module.exports = router;
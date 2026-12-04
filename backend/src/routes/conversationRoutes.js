const express = require("express");
const router = express.Router();

const conversationController = require("../controllers/conversationController");

const {
    verifyToken,
    authorizeAdmin
} = require("../middlewares/authMiddleware");

// GET: Lấy danh sách hội thoại dành cho Admin
router.get(
    "/",
    verifyToken,
    authorizeAdmin,
    conversationController.getConversations
);

module.exports = router;
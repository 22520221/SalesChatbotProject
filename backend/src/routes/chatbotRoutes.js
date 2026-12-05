const express = require("express");
const router = express.Router();

const chatbotController = require("../controllers/chatbotController");
const { verifyToken, authorizeAdmin } = require("../middlewares/authMiddleware");

// Web Chat Widget endpoints
router.post("/message", chatbotController.sendMessage);
router.get("/history/:sessionId", chatbotController.getSessionHistory);

// Admin conversation management endpoints
router.get(
    "/conversations",
    verifyToken,
    authorizeAdmin,
    chatbotController.getAllConversations
);
router.get(
    "/conversations/:id",
    verifyToken,
    authorizeAdmin,
    chatbotController.getConversationById
);

module.exports = router;

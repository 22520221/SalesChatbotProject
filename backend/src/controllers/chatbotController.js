const chatbotService = require("../services/chatbotService");
const conversationService = require("../services/conversationService");

// POST /api/chatbot/message
const sendMessage = async (req, res) => {
    try {
        const { sessionId, messageText, payload, customerId } = req.body;

        if (!sessionId || typeof sessionId !== "string" || !sessionId.trim()) {
            return res.status(400).json({
                success: false,
                message: "sessionId không được để trống!"
            });
        }

        if ((!messageText || !String(messageText).trim()) && !payload) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập nội dung tin nhắn hoặc chọn thao tác!"
            });
        }

        const result = await chatbotService.processIncomingMessage({
            sessionId: sessionId.trim(),
            customerId: customerId ?? null,
            channel: "WEB",
            messageText: messageText ? String(messageText) : "",
            payload: payload || null
        });

        return res.status(200).json({
            success: true,
            message: "Xử lý tin nhắn thành công!",
            data: result
        });
    } catch (error) {
        console.error("Chatbot sendMessage error:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi xử lý tin nhắn chatbot!",
            error: error.message
        });
    }
};

// GET /api/chatbot/history/:sessionId
const getSessionHistory = async (req, res) => {
    try {
        const { sessionId } = req.params;
        const limit = Number(req.query.limit) || 50;

        if (!sessionId || !sessionId.trim()) {
            return res.status(400).json({
                success: false,
                message: "sessionId không hợp lệ!"
            });
        }

        const history = await conversationService.getConversationHistoryBySession(
            sessionId.trim(),
            limit
        );

        return res.status(200).json({
            success: true,
            data: history
        });
    } catch (error) {
        console.error("Chatbot getSessionHistory error:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi lấy lịch sử hội thoại!",
            error: error.message
        });
    }
};

// GET /api/chatbot/conversations (Admin)
const getAllConversations = async (req, res) => {
    try {
        const { channel, status } = req.query;
        const conversations = await conversationService.getAllConversations({
            channel: channel || null,
            status: status || null
        });

        return res.status(200).json({
            success: true,
            data: conversations
        });
    } catch (error) {
        console.error("Chatbot getAllConversations error:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi lấy danh sách hội thoại!",
            error: error.message
        });
    }
};

// GET /api/chatbot/conversations/:id (Admin)
const getConversationById = async (req, res) => {
    try {
        const conversationId = Number(req.params.id);
        if (!Number.isInteger(conversationId) || conversationId <= 0) {
            return res.status(400).json({
                success: false,
                message: "ID hội thoại không hợp lệ!"
            });
        }

        const data = await conversationService.getConversationMessagesById(conversationId);
        if (!data) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy hội thoại!"
            });
        }

        return res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        console.error("Chatbot getConversationById error:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi lấy chi tiết hội thoại!",
            error: error.message
        });
    }
};

module.exports = {
    sendMessage,
    getSessionHistory,
    getAllConversations,
    getConversationById
};

import api from "./api";

export const sendChatbotMessage = async ({
    sessionId,
    messageText = "",
    payload = null,
    customerId = null
}) => {
    const response = await api.post("/chatbot/message", {
        sessionId,
        messageText,
        payload,
        customerId
    });

    if (!response.data.success) {
        throw new Error(response.data.message || "Không thể gửi tin nhắn!");
    }

    return response.data.data;
};

export const getChatbotHistory = async (sessionId) => {
    const response = await api.get(`/chatbot/history/${encodeURIComponent(sessionId)}`);

    if (!response.data.success) {
        throw new Error(response.data.message || "Không thể tải lịch sử hội thoại!");
    }

    return response.data.data;
};

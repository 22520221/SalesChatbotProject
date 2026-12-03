const { sql, connectDB } = require("../config/database");
const customerService = require("./customerService");

const parsePayload = (rawPayload) => {
    if (!rawPayload) return null;
    try {
        return JSON.parse(rawPayload);
    } catch {
        return null;
    }
};

const formatMessageRow = (row) => ({
    MessageID: row.MessageID,
    ConversationID: row.ConversationID,
    SenderType: row.SenderType,
    MessageText: row.MessageText,
    Intent: row.Intent,
    Payload: parsePayload(row.Payload),
    CreatedAt: row.CreatedAt
});

/**
 * Tìm hội thoại đang mở theo MessengerPSID hoặc SessionID; nếu chưa có thì tạo mới.
 * Tự động liên kết CustomerID nếu tìm thấy khách hàng có MessengerPSID tương ứng.
 */
const findOrCreateConversation = async ({
    psid = null,
    sessionId = null,
    customerId = null,
    channel = null
}) => {
    const pool = await connectDB();
    const resolvedChannel = channel || (psid ? "MESSENGER" : "WEB");

    if (!psid && !sessionId) {
        throw new Error("Cần cung cấp MessengerPSID hoặc SessionID để tạo hội thoại!");
    }

    let existing = null;

    if (psid) {
        const res = await pool.request()
            .input("psid", sql.NVarChar(100), psid)
            .query(`
                SELECT TOP 1 *
                FROM dbo.MessengerConversations
                WHERE MessengerPSID = @psid AND Status = 'OPEN'
                ORDER BY ConversationID DESC
            `);
        existing = res.recordset[0] || null;
    } else if (sessionId) {
        const res = await pool.request()
            .input("sessionId", sql.NVarChar(100), sessionId)
            .query(`
                SELECT TOP 1 *
                FROM dbo.MessengerConversations
                WHERE SessionID = @sessionId AND Status = 'OPEN'
                ORDER BY ConversationID DESC
            `);
        existing = res.recordset[0] || null;
    }

    let resolvedCustomerId = customerId;
    if (!resolvedCustomerId && psid) {
        const customer = await customerService.getCustomerByMessengerPSID(psid);
        if (customer) {
            resolvedCustomerId = customer.CustomerID;
        }
    }

    if (existing) {
        if (resolvedCustomerId && !existing.CustomerID) {
            await pool.request()
                .input("conversationId", sql.Int, existing.ConversationID)
                .input("customerId", sql.Int, resolvedCustomerId)
                .query(`
                    UPDATE dbo.MessengerConversations
                    SET CustomerID = @customerId
                    WHERE ConversationID = @conversationId
                `);
            existing.CustomerID = resolvedCustomerId;
        }
        return existing;
    }

    const insertRes = await pool.request()
        .input("customerId", sql.Int, resolvedCustomerId ?? null)
        .input("psid", sql.NVarChar(100), psid ?? null)
        .input("sessionId", sql.NVarChar(100), sessionId ?? null)
        .input("channel", sql.VarChar(20), resolvedChannel)
        .query(`
            INSERT INTO dbo.MessengerConversations (
                CustomerID,
                MessengerPSID,
                SessionID,
                Channel,
                Status
            )
            OUTPUT INSERTED.*
            VALUES (
                @customerId,
                @psid,
                @sessionId,
                @channel,
                'OPEN'
            )
        `);

    return insertRes.recordset[0];
};

/**
 * Lưu một tin nhắn vào MessengerMessages và cập nhật LastMessageAt của hội thoại.
 */
const saveMessage = async ({
    conversationId,
    senderType,
    messageText,
    intent = null,
    payload = null
}) => {
    const pool = await connectDB();
    const serializedPayload = payload ? JSON.stringify(payload) : null;

    const insertRes = await pool.request()
        .input("conversationId", sql.Int, conversationId)
        .input("senderType", sql.VarChar(20), senderType)
        .input("messageText", sql.NVarChar(sql.MAX), messageText)
        .input("intent", sql.VarChar(50), intent)
        .input("payload", sql.NVarChar(sql.MAX), serializedPayload)
        .query(`
            INSERT INTO dbo.MessengerMessages (
                ConversationID,
                SenderType,
                MessageText,
                Intent,
                Payload
            )
            OUTPUT INSERTED.*
            VALUES (
                @conversationId,
                @senderType,
                @messageText,
                @intent,
                @payload
            )
        `);

    await pool.request()
        .input("conversationId", sql.Int, conversationId)
        .query(`
            UPDATE dbo.MessengerConversations
            SET LastMessageAt = SYSDATETIME()
            WHERE ConversationID = @conversationId
        `);

    return formatMessageRow(insertRes.recordset[0]);
};

/**
 * Lấy N tin nhắn gần nhất theo thứ tự thời gian tăng dần để làm ngữ cảnh cho Chatbot.
 */
const getRecentMessages = async (conversationId, limit = 10) => {
    const pool = await connectDB();

    const res = await pool.request()
        .input("conversationId", sql.Int, conversationId)
        .input("limit", sql.Int, limit)
        .query(`
            SELECT *
            FROM (
                SELECT TOP (@limit) *
                FROM dbo.MessengerMessages
                WHERE ConversationID = @conversationId
                ORDER BY CreatedAt DESC, MessageID DESC
            ) AS recent
            ORDER BY CreatedAt ASC, MessageID ASC
        `);

    return res.recordset.map(formatMessageRow);
};

/**
 * Lấy lịch sử hội thoại theo SessionID (dùng cho Web Chat Widget).
 */
const getConversationHistoryBySession = async (sessionId, limit = 50) => {
    const pool = await connectDB();

    const convRes = await pool.request()
        .input("sessionId", sql.NVarChar(100), sessionId)
        .query(`
            SELECT TOP 1 *
            FROM dbo.MessengerConversations
            WHERE SessionID = @sessionId
            ORDER BY ConversationID DESC
        `);

    const conversation = convRes.recordset[0] || null;
    if (!conversation) {
        return { conversation: null, messages: [] };
    }

    const messages = await getRecentMessages(conversation.ConversationID, limit);
    return { conversation, messages };
};

/**
 * Lấy danh sách tất cả hội thoại (phục vụ Admin Dashboard).
 */
const getAllConversations = async ({ channel = null, status = null } = {}) => {
    const pool = await connectDB();

    const res = await pool.request()
        .input("channel", sql.VarChar(20), channel)
        .input("status", sql.VarChar(20), status)
        .query(`
            SELECT
                mc.ConversationID,
                mc.CustomerID,
                mc.MessengerPSID,
                mc.SessionID,
                mc.Channel,
                mc.Status,
                mc.LastMessageAt,
                mc.CreatedAt,
                c.FullName AS CustomerName,
                c.Email AS CustomerEmail,
                c.Phone AS CustomerPhone,
                lm.MessageText AS LastMessageText,
                lm.SenderType AS LastMessageSender
            FROM dbo.MessengerConversations mc
            LEFT JOIN dbo.Customers c
                ON mc.CustomerID = c.CustomerID
            OUTER APPLY (
                SELECT TOP 1 MessageText, SenderType
                FROM dbo.MessengerMessages m
                WHERE m.ConversationID = mc.ConversationID
                ORDER BY m.CreatedAt DESC, m.MessageID DESC
            ) lm
            WHERE
                (@channel IS NULL OR mc.Channel = @channel)
                AND (@status IS NULL OR mc.Status = @status)
            ORDER BY mc.LastMessageAt DESC, mc.ConversationID DESC
        `);

    return res.recordset;
};

/**
 * Lấy chi tiết tin nhắn của một hội thoại theo ConversationID.
 */
const getConversationMessagesById = async (conversationId, limit = 100) => {
    const pool = await connectDB();

    const convRes = await pool.request()
        .input("conversationId", sql.Int, conversationId)
        .query(`
            SELECT
                mc.*,
                c.FullName AS CustomerName,
                c.Email AS CustomerEmail,
                c.Phone AS CustomerPhone
            FROM dbo.MessengerConversations mc
            LEFT JOIN dbo.Customers c
                ON mc.CustomerID = c.CustomerID
            WHERE mc.ConversationID = @conversationId
        `);

    const conversation = convRes.recordset[0] || null;
    if (!conversation) {
        return null;
    }

    const messages = await getRecentMessages(conversationId, limit);
    return { conversation, messages };
};

module.exports = {
    findOrCreateConversation,
    saveMessage,
    getRecentMessages,
    getConversationHistoryBySession,
    getAllConversations,
    getConversationMessagesById
};

const crypto = require("crypto");
const chatbotService = require("../services/chatbotService");
const messengerService = require("../services/messengerService");

/**
 * Xác thực chữ ký X-Hub-Signature-256 từ Meta Webhook (nếu đã cấu hình FB_APP_SECRET).
 */
const verifySignature = (req) => {
    const appSecret = process.env.FB_APP_SECRET;
    if (!appSecret || appSecret.startsWith("your_")) {
        return true;
    }

    const signatureHeader = req.headers["x-hub-signature-256"];
    if (!signatureHeader || !req.rawBody) {
        return false;
    }

    const expectedHash = crypto
        .createHmac("sha256", appSecret)
        .update(req.rawBody)
        .digest("hex");

    const expectedSignature = `sha256=${expectedHash}`;
    const sigBuf = Buffer.from(signatureHeader);
    const expBuf = Buffer.from(expectedSignature);

    if (sigBuf.length !== expBuf.length) {
        return false;
    }

    return crypto.timingSafeEqual(sigBuf, expBuf);
};

// GET /api/webhook - Xác minh Webhook với Meta Developer Portal
const verifyWebhook = (req, res) => {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    const verifyToken = process.env.FB_VERIFY_TOKEN || "sales_chatbot_verify_token";

    if (mode === "subscribe" && token === verifyToken) {
        console.log("[Webhook] Xác minh Facebook Webhook thành công!");
        return res.status(200).send(challenge);
    }

    return res.status(403).json({
        success: false,
        message: "Xác minh Webhook thất bại!"
    });
};

const processMessagingEvent = async (event) => {
    const senderPsid = event.sender?.id;
    if (!senderPsid) return;

    // Bỏ qua echo message do chính Page gửi đi
    if (event.message?.is_echo) return;

    const messageText = event.message?.text || "";
    const payload =
        event.message?.quick_reply?.payload ||
        event.postback?.payload ||
        null;

    if (!messageText && !payload) return;

    try {
        await messengerService.sendSenderAction(senderPsid, "typing_on");

        const result = await chatbotService.processIncomingMessage({
            psid: senderPsid,
            channel: "MESSENGER",
            messageText,
            payload
        });

        await messengerService.sendChatbotReply(senderPsid, result.reply);
    } catch (error) {
        console.error(`[Webhook] Lỗi xử lý tin nhắn từ PSID ${senderPsid}:`, error);
    }
};

// POST /api/webhook - Nhận và xử lý sự kiện tin nhắn từ Facebook Messenger
const handleWebhookEvent = async (req, res) => {
    if (!verifySignature(req)) {
        return res.status(403).json({
            success: false,
            message: "Chữ ký Webhook không hợp lệ!"
        });
    }

    const body = req.body;
    if (body?.object !== "page") {
        return res.sendStatus(404);
    }

    // Trả 200 OK ngay để tránh Meta retry do timeout
    res.status(200).send("EVENT_RECEIVED");

    const entries = Array.isArray(body.entry) ? body.entry : [];
    for (const entry of entries) {
        const events = Array.isArray(entry.messaging) ? entry.messaging : [];
        for (const event of events) {
            await processMessagingEvent(event);
        }
    }
};

module.exports = {
    verifyWebhook,
    handleWebhookEvent
};

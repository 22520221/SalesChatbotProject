const formatCurrency = (amount) =>
    new Intl.NumberFormat("vi-VN").format(Number(amount || 0)) + " đ";

const getGraphConfig = () => {
    const token = process.env.FB_PAGE_ACCESS_TOKEN;
    const version = process.env.FB_GRAPH_API_VERSION || "v19.0";
    const hasValidToken = Boolean(token && !token.startsWith("your_"));
    return { token, version, hasValidToken };
};

const callSendAPI = async (body) => {
    const { token, version, hasValidToken } = getGraphConfig();

    if (!hasValidToken) {
        console.warn("[MessengerService] Chưa cấu hình FB_PAGE_ACCESS_TOKEN, bỏ qua gửi ra Facebook.");
        return { skipped: true };
    }

    const url = `https://graph.facebook.com/${version}/me/messages?access_token=${encodeURIComponent(token)}`;
    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    });

    const data = await response.json();
    if (!response.ok) {
        throw new Error(`Facebook Send API error (${response.status}): ${JSON.stringify(data)}`);
    }

    return data;
};

const sendSenderAction = async (psid, action = "typing_on") => {
    try {
        return await callSendAPI({
            recipient: { id: psid },
            sender_action: action
        });
    } catch (error) {
        console.warn("[MessengerService] sendSenderAction warning:", error.message);
        return null;
    }
};

const sendTextAndQuickReplies = async (psid, text, quickReplies = []) => {
    const messagePayload = {
        text: (text || "").slice(0, 2000)
    };

    if (Array.isArray(quickReplies) && quickReplies.length > 0) {
        messagePayload.quick_replies = quickReplies.slice(0, 13).map((qr) => ({
            content_type: "text",
            title: String(qr.title || "Chọn").slice(0, 20),
            payload: String(qr.payload || qr.title || "MENU_MAIN")
        }));
    }

    return await callSendAPI({
        recipient: { id: psid },
        messaging_type: "RESPONSE",
        message: messagePayload
    });
};

const sendProductCards = async (psid, cards = []) => {
    if (!Array.isArray(cards) || cards.length === 0) return null;

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";

    const elements = cards.slice(0, 10).map((card) => {
        const productUrl = `${frontendUrl}/products/${card.ProductID}`;
        const element = {
            title: String(card.ProductName).slice(0, 80),
            subtitle: `Giá: ${formatCurrency(card.Price)} | Còn ${card.StockQuantity} sp`,
            buttons: [
                {
                    type: "web_url",
                    url: productUrl,
                    title: "Xem chi tiết"
                },
                {
                    type: "web_url",
                    url: `${frontendUrl}/cart?items=${card.ProductID}:1&psid=${encodeURIComponent(psid || "")}`,
                    title: "Thêm vào giỏ"
                }
            ]
        };

        if (card.ImageURL) {
            let resolvedImageUrl = card.ImageURL;
            const publicBase = process.env.BACKEND_PUBLIC_URL?.replace(/\/+$/, "");
            if (publicBase) {
                if (resolvedImageUrl.startsWith("/")) {
                    resolvedImageUrl = `${publicBase}${resolvedImageUrl}`;
                } else if (/^https?:\/\/localhost(:\d+)?\//i.test(resolvedImageUrl)) {
                    resolvedImageUrl = resolvedImageUrl.replace(
                        /^https?:\/\/localhost(:\d+)?/i,
                        publicBase
                    );
                }
            }
            if (/^https?:\/\//i.test(resolvedImageUrl) && !/^https?:\/\/localhost/i.test(resolvedImageUrl)) {
                element.image_url = resolvedImageUrl;
            }
        }

        return element;
    });

    return await callSendAPI({
        recipient: { id: psid },
        messaging_type: "RESPONSE",
        message: {
            attachment: {
                type: "template",
                payload: {
                    template_type: "generic",
                    elements
                }
            }
        }
    });
};

const sendCartLinkButton = async (psid, cartUrl) => {
    if (!psid || !cartUrl) return null;

    return await callSendAPI({
        recipient: { id: psid },
        messaging_type: "RESPONSE",
        message: {
            attachment: {
                type: "template",
                payload: {
                    template_type: "button",
                    text: "Giỏ hàng của bạn đã được chuẩn bị sẵn. Nhấn nút bên dưới để kiểm tra và đặt hàng nhé:",
                    buttons: [
                        {
                            type: "web_url",
                            url: cartUrl,
                            title: "Mở giỏ hàng"
                        }
                    ]
                }
            }
        }
    });
};

const sendChatbotReply = async (psid, reply) => {
    if (!psid || !reply) return null;

    await sendTextAndQuickReplies(psid, reply.text, reply.quickReplies);

    if (Array.isArray(reply.cards) && reply.cards.length > 0) {
        await sendProductCards(psid, reply.cards, psid);
    }

    if (reply.cartUrl) {
        await sendCartLinkButton(psid, reply.cartUrl);
    }

    return true;
};

module.exports = {
    sendSenderAction,
    sendTextAndQuickReplies,
    sendProductCards,
    sendChatbotReply
};

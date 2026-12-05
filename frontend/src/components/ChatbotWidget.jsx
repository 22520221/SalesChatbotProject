import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bot, MessageCircle, Mic, MicOff, Send, X } from "lucide-react";
import {
    getChatbotHistory,
    sendChatbotMessage
} from "../services/chatbotService";
import "./ChatbotWidget.css";

const SESSION_STORAGE_KEY = "sales_chatbot_session_id";

const INITIAL_BOT_MESSAGE = {
    id: "welcome",
    senderType: "BOT",
    text: "Xin chào! Mình là trợ lý AI của shop. Bạn cần tư vấn sản phẩm, xem chính sách hay tra cứu đơn hàng?",
    quickReplies: [
        { title: "🛍️ Tư vấn sản phẩm", payload: "MENU_PRODUCTS" },
        { title: "📜 Chính sách bán hàng", payload: "MENU_POLICIES" },
        { title: "📦 Tra cứu đơn hàng", payload: "TRACK_ORDER" }
    ],
    cards: []
};

const getOrCreateSessionId = () => {
    let sessionId = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!sessionId) {
        sessionId = `web_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
        localStorage.setItem(SESSION_STORAGE_KEY, sessionId);
    }
    return sessionId;
};

const formatPrice = (price) =>
    new Intl.NumberFormat("vi-VN").format(Number(price || 0)) + " đ";

function ChatbotWidget() {
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([INITIAL_BOT_MESSAGE]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [hasLoadedHistory, setHasLoadedHistory] = useState(false);
    const [sessionId] = useState(getOrCreateSessionId);
    const [isListening, setIsListening] = useState(false);
    const messagesEndRef = useRef(null);
    const recognitionRef = useRef(null);

    const SpeechRecognition =
        typeof window !== "undefined"
            ? window.SpeechRecognition || window.webkitSpeechRecognition
            : null;
    const isSpeechSupported = Boolean(SpeechRecognition);

    useEffect(() => {
        return () => {
            recognitionRef.current?.stop();
        };
    }, []);

    useEffect(() => {
        if (isOpen && !hasLoadedHistory) {
            setHasLoadedHistory(true);
            getChatbotHistory(sessionId)
                .then((data) => {
                    if (Array.isArray(data?.messages) && data.messages.length > 0) {
                        const mapped = data.messages.map((m) => ({
                            id: m.MessageID,
                            senderType: m.SenderType,
                            text: m.MessageText,
                            quickReplies: m.Payload?.quickReplies || [],
                            cards: m.Payload?.cards || [],
                            cartUrl: m.Payload?.cartUrl || null
                        }));
                        setMessages(mapped);
                    }
                })
                .catch(() => {
                    // Giữ tin nhắn chào mặc định nếu chưa tải được lịch sử
                });
        }
    }, [isOpen, hasLoadedHistory, sessionId]);

    useEffect(() => {
        if (isOpen) {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, isLoading, isOpen]);

    const handleSend = async ({ text = "", payload = null } = {}) => {
        const trimmed = text.trim();
        if ((!trimmed && !payload) || isLoading) return;

        const displayText = trimmed || payload;
        const userMsg = {
            id: `user_${Date.now()}`,
            senderType: "CUSTOMER",
            text: displayText,
            quickReplies: [],
            cards: []
        };

        setMessages((prev) => [...prev, userMsg]);
        if (trimmed) setInput("");
        setIsLoading(true);

        try {
            const data = await sendChatbotMessage({
                sessionId,
                messageText: trimmed,
                payload
            });

            const reply = data?.reply;
            const botMsg = {
                id: data?.message?.MessageID || `bot_${Date.now()}`,
                senderType: "BOT",
                text: reply?.text || "Mình đã nhận được tin nhắn của bạn.",
                quickReplies: reply?.quickReplies || [],
                cards: reply?.cards || [],
                cartUrl: reply?.cartUrl || null
            };
            setMessages((prev) => [...prev, botMsg]);
        } catch (error) {
            setMessages((prev) => [
                ...prev,
                {
                    id: `err_${Date.now()}`,
                    senderType: "BOT",
                    text: "Xin lỗi, kết nối tới máy chủ chatbot đang gặp sự cố. Bạn vui lòng thử lại sau nhé!",
                    quickReplies: INITIAL_BOT_MESSAGE.quickReplies,
                    cards: []
                }
            ]);
            console.error("Chatbot error:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        if (isListening) {
            recognitionRef.current?.stop();
        }
        handleSend({ text: input });
    };

    const toggleListening = () => {
        if (!SpeechRecognition) return;

        if (isListening) {
            recognitionRef.current?.stop();
            setIsListening(false);
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = "vi-VN";
        recognition.interimResults = true;
        recognition.continuous = false;

        recognition.onstart = () => {
            setIsListening(true);
        };

        recognition.onresult = (event) => {
            const transcript = Array.from(event.results)
                .map((result) => result[0]?.transcript || "")
                .join(" ")
                .trim();
            setInput(transcript);
        };

        recognition.onerror = () => {
            setIsListening(false);
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
    };

    return (
        <div className="chatbot-widget-container">
            {isOpen && (
                <div className="chatbot-window" role="dialog" aria-label="Trợ lý bán hàng">
                    <div className="chatbot-header">
                        <div className="chatbot-header-info">
                            <div className="chatbot-avatar">
                                <Bot size={20} />
                            </div>
                            <div>
                                <h3>Trợ lý bán hàng</h3>
                                <span className="chatbot-status">Trực tuyến • Hỗ trợ 24/7</span>
                            </div>
                        </div>
                        <button
                            type="button"
                            className="chatbot-close-btn"
                            onClick={() => setIsOpen(false)}
                            aria-label="Đóng khung chat"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <div className="chatbot-messages">
                        {messages.map((msg, index) => {
                            const isLastBot =
                                msg.senderType === "BOT" && index === messages.length - 1;

                            return (
                                <div
                                    key={msg.id}
                                    className={`chatbot-msg-group ${
                                        msg.senderType === "CUSTOMER" ? "user" : "bot"
                                    }`}
                                >
                                    <div className="chatbot-bubble">{msg.text}</div>

                                    {Array.isArray(msg.cards) && msg.cards.length > 0 && (
                                        <div className="chatbot-cards">
                                            {msg.cards.map((card) => (
                                                <div
                                                    key={card.ProductID}
                                                    className="chatbot-product-card"
                                                    onClick={() =>
                                                        navigate(`/products/${card.ProductID}`)
                                                    }
                                                >
                                                    {card.ImageURL && (
                                                        <img
                                                            src={card.ImageURL}
                                                            alt={card.ProductName}
                                                            className="chatbot-card-img"
                                                        />
                                                    )}
                                                    <div className="chatbot-card-body">
                                                        <h4>{card.ProductName}</h4>
                                                        <p className="chatbot-card-price">
                                                            {formatPrice(card.Price)}
                                                        </p>
                                                        <span className="chatbot-card-stock">
                                                            {card.StockQuantity > 0
                                                                ? `Còn ${card.StockQuantity} sản phẩm`
                                                                : "Tạm hết hàng"}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {msg.cartUrl && (
                                        <button
                                            type="button"
                                            className="chatbot-cart-btn"
                                            onClick={() => {
                                                try {
                                                    const parsed = new URL(msg.cartUrl);
                                                    navigate(`${parsed.pathname}${parsed.search}`);
                                                } catch {
                                                    navigate("/cart");
                                                }
                                            }}
                                        >
                                            🛒 Mở giỏ hàng đã chọn
                                        </button>
                                    )}

                                    {isLastBot &&
                                        Array.isArray(msg.quickReplies) &&
                                        msg.quickReplies.length > 0 && (
                                            <div className="chatbot-quick-replies">
                                                {msg.quickReplies.map((qr) => (
                                                    <button
                                                        key={`${qr.payload}_${qr.title}`}
                                                        type="button"
                                                        className="chatbot-quick-btn"
                                                        onClick={() =>
                                                            handleSend({
                                                                text: qr.title,
                                                                payload: qr.payload
                                                            })
                                                        }
                                                    >
                                                        {qr.title}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                </div>
                            );
                        })}

                        {isLoading && (
                            <div className="chatbot-msg-group bot">
                                <div className="chatbot-bubble chatbot-typing">
                                    Đang trả lời...
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <form className="chatbot-input-area" onSubmit={handleFormSubmit}>
                        <input
                            type="text"
                            placeholder={
                                isListening
                                    ? "Đang nghe... hãy nói tiếng Việt"
                                    : "Nhập câu hỏi hoặc mã đơn hàng..."
                            }
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            disabled={isLoading}
                        />
                        {isSpeechSupported && (
                            <button
                                type="button"
                                className={`chatbot-mic-btn ${isListening ? "listening" : ""}`}
                                onClick={toggleListening}
                                disabled={isLoading}
                                aria-label={isListening ? "Dừng ghi âm" : "Nói bằng giọng nói"}
                                title={isListening ? "Dừng ghi âm" : "Nhập bằng giọng nói (Tiếng Việt)"}
                            >
                                {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                            </button>
                        )}
                        <button
                            type="submit"
                            disabled={isLoading || !input.trim()}
                            aria-label="Gửi tin nhắn"
                        >
                            <Send size={18} />
                        </button>
                    </form>
                </div>
            )}

            <button
                type="button"
                className="chatbot-toggle-btn"
                onClick={() => setIsOpen((prev) => !prev)}
                aria-label="Mở hộp chat tư vấn"
            >
                {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
            </button>
        </div>
    );
}

export default ChatbotWidget;

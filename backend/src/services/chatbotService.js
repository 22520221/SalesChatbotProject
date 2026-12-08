const productService = require("./productService");
const categoryService = require("./categoryService");
const policyService = require("./policyService");
const orderService = require("./orderService");
const conversationService = require("./conversationService");

const DEFAULT_QUICK_REPLIES = [
    { title: "🛍️ Tư vấn sản phẩm", payload: "MENU_PRODUCTS" },
    { title: "📜 Chính sách bán hàng", payload: "MENU_POLICIES" },
    { title: "📦 Tra cứu đơn hàng", payload: "TRACK_ORDER" }
];

const normalizeText = (text = "") =>
    text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d")
        .trim();

const formatCurrency = (amount) =>
    new Intl.NumberFormat("vi-VN").format(Number(amount || 0)) + " đ";

const formatProductCard = (p) => ({
    ProductID: p.ProductID,
    ProductName: p.ProductName,
    CategoryName: p.CategoryName || null,
    Price: Number(p.Price || 0),
    StockQuantity: Number(p.StockQuantity || 0),
    ImageURL: p.ImageURL || null
});

// =====================================
// DATABASE LOOKUP HELPERS
// =====================================

const lookupProducts = async ({ keyword = null, categoryId = null, maxPrice = null } = {}) => {
    const products = await productService.getAllProducts({
        search: keyword || null,
        categoryId: categoryId || null,
        isActive: 1
    });

    let filtered = products;
    if (maxPrice !== null && !Number.isNaN(Number(maxPrice))) {
        filtered = filtered.filter((p) => Number(p.Price) <= Number(maxPrice));
    }

    // Ưu tiên sản phẩm còn hàng
    filtered.sort((a, b) => (b.StockQuantity > 0 ? 1 : 0) - (a.StockQuantity > 0 ? 1 : 0));

    return filtered.slice(0, 10).map(formatProductCard);
};

const lookupCategories = async () => {
    const categories = await categoryService.getAllCategories();
    return categories.filter((c) => c.IsActive !== false && c.IsActive !== 0);
};

const lookupPolicies = async ({ policyType = null, keyword = null } = {}) => {
    const policies = await policyService.getAllPolicies({
        policyType: policyType || null,
        isActive: 1
    });

    if (!keyword) return policies;

    const normKey = normalizeText(keyword);
    return policies.filter(
        (p) =>
            normalizeText(p.Title).includes(normKey) ||
            normalizeText(p.PolicyType).includes(normKey) ||
            normalizeText(p.Content).includes(normKey)
    );
};

const lookupOrder = async ({ orderCode, phone = null, conversationCustomerId = null }) => {
    if (!orderCode) {
        return { found: false, message: "Vui lòng cung cấp mã đơn hàng." };
    }

    const order = await orderService.getOrderByCode(orderCode.trim().toUpperCase());
    if (!order) {
        return { found: false, message: `Không tìm thấy đơn hàng có mã ${orderCode}.` };
    }

    const isOwnerByCustomer =
        conversationCustomerId &&
        order.CustomerID &&
        Number(conversationCustomerId) === Number(order.CustomerID);

    let isPhoneVerified = false;
    if (phone && order.RecipientPhone) {
        const cleanInput = phone.replace(/\D/g, "");
        const cleanOrderPhone = order.RecipientPhone.replace(/\D/g, "");
        if (
            cleanInput.length >= 4 &&
            (cleanOrderPhone === cleanInput || cleanOrderPhone.endsWith(cleanInput))
        ) {
            isPhoneVerified = true;
        }
    }

    if (!isOwnerByCustomer && !isPhoneVerified) {
        return {
            found: true,
            requiresVerification: true,
            orderCode: order.OrderCode
        };
    }

    return {
        found: true,
        requiresVerification: false,
        order: {
            OrderCode: order.OrderCode,
            OrderStatus: order.OrderStatus,
            PaymentStatus: order.PaymentStatus,
            PaymentMethod: order.PaymentMethod,
            TotalAmount: Number(order.TotalAmount || 0),
            OrderDate: order.OrderDate,
            RecipientName: order.RecipientName,
            ShippingAddress: order.ShippingAddress
        }
    };
};

const buildCartLink = async ({ items = [], psid = null }) => {
    if (!Array.isArray(items) || items.length === 0) {
        return { error: "Danh sách sản phẩm trống." };
    }

    const validPairs = [];
    const summaryItems = [];
    let totalEstimated = 0;

    for (const item of items) {
        const productId = Number(item.productId);
        const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
        if (!Number.isInteger(productId) || productId <= 0) continue;

        const product = await productService.getProductById(productId);
        if (!product || !product.IsActive || product.StockQuantity <= 0) continue;

        const clampedQty = Math.min(qty, Number(product.StockQuantity));
        validPairs.push(`${product.ProductID}:${clampedQty}`);
        totalEstimated += Number(product.Price || 0) * clampedQty;
        summaryItems.push({
            ProductID: product.ProductID,
            ProductName: product.ProductName,
            Quantity: clampedQty,
            Price: Number(product.Price || 0)
        });
    }

    if (validPairs.length === 0) {
        return { error: "Không tìm thấy sản phẩm hợp lệ hoặc còn hàng." };
    }

    const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, "");
    let cartUrl = `${frontendUrl}/cart?items=${validPairs.join(",")}`;
    if (psid) {
        cartUrl += `&psid=${encodeURIComponent(psid)}`;
    }

    return {
        cartUrl,
        items: summaryItems,
        totalEstimated
    };
};

// =====================================
// QUICK REPLY / POSTBACK HANDLER
// =====================================

const handleQuickPayload = async (payload, conversation) => {
    if (!payload) return null;

    if (payload === "GET_STARTED" || payload === "MENU_MAIN") {
        return {
            intent: "GREETING",
            text: "Xin chào! Mình là trợ lý bán hàng của shop. Bạn muốn mình hỗ trợ gì hôm nay?",
            quickReplies: DEFAULT_QUICK_REPLIES,
            cards: []
        };
    }

    if (payload === "MENU_PRODUCTS") {
        const categories = await lookupCategories();
        const products = await lookupProducts();
        const catReplies = categories.slice(0, 4).map((c) => ({
            title: c.CategoryName,
            payload: `SEARCH_CATEGORY_${c.CategoryID}`
        }));

        return {
            intent: "PRODUCT_SEARCH",
            text:
                products.length > 0
                    ? "Dưới đây là một số sản phẩm nổi bật hiện có tại shop. Bạn cũng có thể chọn danh mục bên dưới hoặc nhắn tên sản phẩm cần tìm nhé:"
                    : "Hiện tại shop chưa có sản phẩm nào đang mở bán.",
            quickReplies: [...catReplies, { title: "📦 Tra cứu đơn hàng", payload: "TRACK_ORDER" }],
            cards: products
        };
    }

    if (payload.startsWith("SEARCH_CATEGORY_")) {
        const categoryId = Number(payload.replace("SEARCH_CATEGORY_", ""));
        const products = await lookupProducts({ categoryId });

        return {
            intent: "PRODUCT_SEARCH",
            text:
                products.length > 0
                    ? `Mình tìm thấy ${products.length} sản phẩm trong danh mục bạn chọn:`
                    : "Danh mục này hiện chưa có sản phẩm nào.",
            quickReplies: DEFAULT_QUICK_REPLIES,
            cards: products
        };
    }

    if (payload === "MENU_POLICIES") {
        const policies = await lookupPolicies();
        if (policies.length === 0) {
            return {
                intent: "POLICY_LOOKUP",
                text: "Hiện tại cửa hàng chưa cập nhật chính sách bán hàng nào.",
                quickReplies: DEFAULT_QUICK_REPLIES,
                cards: []
            };
        }

        const policyReplies = policies.slice(0, 5).map((p) => ({
            title: p.Title.slice(0, 20),
            payload: `POLICY_${p.PolicyID}`
        }));

        return {
            intent: "POLICY_LOOKUP",
            text: "Shop có các chính sách sau, bạn chọn mục muốn xem chi tiết nhé:",
            quickReplies: policyReplies,
            cards: []
        };
    }

    if (payload.startsWith("POLICY_")) {
        const policyId = Number(payload.replace("POLICY_", ""));
        const policy = await policyService.getPolicyById(policyId);

        if (!policy || !policy.IsActive) {
            return {
                intent: "POLICY_LOOKUP",
                text: "Không tìm thấy thông tin chính sách này.",
                quickReplies: DEFAULT_QUICK_REPLIES,
                cards: []
            };
        }

        return {
            intent: "POLICY_LOOKUP",
            text: `📌 ${policy.Title}\n\n${policy.Content}`,
            quickReplies: DEFAULT_QUICK_REPLIES,
            cards: []
        };
    }

    if (payload === "TRACK_ORDER") {
        return {
            intent: "ORDER_TRACKING",
            text: "Để tra cứu đơn hàng, bạn vui lòng nhắn theo cú pháp:\nMã đơn hàng + 4 số cuối SĐT nhận hàng.\nVí dụ: ORD-2026001 6789",
            quickReplies: [
                { title: "🛍️ Xem sản phẩm", payload: "MENU_PRODUCTS" },
                { title: "📜 Chính sách", payload: "MENU_POLICIES" }
            ],
            cards: []
        };
    }

    if (conversation && payload.startsWith("ORDER_CODE_")) {
        const code = payload.replace("ORDER_CODE_", "");
        return await buildOrderReply(code, null, conversation.CustomerID);
    }

    return null;
};

const buildOrderReply = async (orderCode, phone, customerId) => {
    const res = await lookupOrder({
        orderCode,
        phone,
        conversationCustomerId: customerId
    });

    if (!res.found) {
        return {
            intent: "ORDER_TRACKING",
            text: `${res.message} Bạn kiểm tra lại mã đơn hàng giúp mình nhé.`,
            quickReplies: DEFAULT_QUICK_REPLIES,
            cards: []
        };
    }

    if (res.requiresVerification) {
        return {
            intent: "ORDER_TRACKING",
            text: `Mình tìm thấy đơn hàng ${res.orderCode}. Để bảo mật thông tin, bạn vui lòng nhắn kèm 4 số cuối số điện thoại nhận hàng (ví dụ: ${res.orderCode} 1234).`,
            quickReplies: DEFAULT_QUICK_REPLIES,
            cards: []
        };
    }

    const o = res.order;
    return {
        intent: "ORDER_TRACKING",
        text:
            `📦 Thông tin đơn hàng ${o.OrderCode}:\n` +
            `• Trạng thái đơn: ${o.OrderStatus}\n` +
            `• Thanh toán: ${o.PaymentStatus} (${o.PaymentMethod})\n` +
            `• Tổng tiền: ${formatCurrency(o.TotalAmount)}\n` +
            `• Người nhận: ${o.RecipientName}\n` +
            `• Giao tới: ${o.ShippingAddress}`,
        quickReplies: DEFAULT_QUICK_REPLIES,
        cards: []
    };
};

// =====================================
// RULE-BASED FALLBACK HANDLER
// =====================================

const extractOrderAndPhone = (messageText) => {
    const orderMatch = messageText.match(/\b((?:ORD|DH)[-_]?\w+)\b/i);
    const phoneMatch = messageText.match(/\b(\d{4,11})\b/);
    return {
        orderCode: orderMatch ? orderMatch[1] : null,
        phone: phoneMatch ? phoneMatch[1] : null
    };
};

const extractMaxPrice = (normText) => {
    const kMatch = normText.match(/(?:duoi|<=|<|tam|khoang)\s*(\d+)\s*(k|nghin|ngan)/i);
    if (kMatch) return Number(kMatch[1]) * 1000;

    const trMatch = normText.match(/(?:duoi|<=|<|tam|khoang)\s*(\d+(?:[.,]\d+)?)\s*(tr|trieu)/i);
    if (trMatch) return Number(trMatch[1].replace(",", ".")) * 1000000;

    return null;
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const matchProductsInSentence = (normText, allProducts) => {
    const candidates = allProducts
        .map((p) => {
            const full = normalizeText(p.ProductName);
            const core = full.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();
            return { product: p, full, core };
        })
        .sort((a, b) => b.core.length - a.core.length);

    let workingText = normText;
    const matched = [];

    for (const item of candidates) {
        const phrase = workingText.includes(item.full)
            ? item.full
            : item.core.length >= 4 && workingText.includes(item.core)
                ? item.core
                : null;

        if (!phrase) continue;

        const qtyRegex = new RegExp(`(?:^|\\s)(\\d+)\\s+${escapeRegex(phrase)}`);
        const qtyMatch = workingText.match(qtyRegex);
        const quantity = qtyMatch ? Math.max(1, Number(qtyMatch[1])) : 1;

        matched.push({ product: item.product, quantity });
        workingText = workingText.replace(phrase, " ");
    }

    return matched;
};

const handleRuleBased = async (messageText, conversation) => {
    const norm = normalizeText(messageText);

    // 1. Tra cứu đơn hàng nếu có mã đơn hoặc nhắc tới đơn hàng
    const { orderCode, phone } = extractOrderAndPhone(messageText);
    if (orderCode) {
        return await buildOrderReply(orderCode, phone, conversation?.CustomerID);
    }

    if (norm.includes("don hang") || norm.includes("kiem tra don") || norm.includes("tra cuu don")) {
        return await handleQuickPayload("TRACK_ORDER", conversation);
    }

    // 2. Tra cứu chính sách
    const policyKeywords = [
        "chinh sach",
        "bao hanh",
        "doi tra",
        "hoan tien",
        "van chuyen",
        "giao hang",
        "phi ship",
        "thanh toan"
    ];
    const matchedPolicyKey = policyKeywords.find((kw) => norm.includes(kw));
    if (matchedPolicyKey) {
        const policies = await lookupPolicies({ keyword: matchedPolicyKey });
        if (policies.length > 0) {
            const p = policies[0];
            return {
                intent: "POLICY_LOOKUP",
                text: `📌 ${p.Title}\n\n${p.Content}`,
                quickReplies: DEFAULT_QUICK_REPLIES,
                cards: []
            };
        }
        return await handleQuickPayload("MENU_POLICIES", conversation);
    }

    // 3. Chào hỏi
    if (/^(xin chao|chao|hello|hi|hey|alo|bat dau)\b/.test(norm)) {
        return await handleQuickPayload("GET_STARTED", conversation);
    }

    // 4. Tư vấn / tìm kiếm sản phẩm
    const maxPrice = extractMaxPrice(norm);
    const cleanedSearch = messageText
        .replace(/[.,?!;:"'()]/g, " ")
        .replace(
            /(^|\s)(tìm|kiếm|tư vấn|cho|xem|có|bán|sản phẩm|giá|dưới|khoảng|tầm|shop|cửa hàng|mình|tôi|em|anh|chị|bạn|muốn|mua|cần|nào|không|ko|với|giúp|nhé|nha|ạ|ơi|được|gì|những|các|một|vài|mẫu|loại|bao nhiêu|tiền)(?=\s|$)/gi,
            " "
        )
        .replace(/\d+\s*(k|tr|triệu|nghìn|ngàn|đ|vnd)/gi, " ")
        .replace(/\s+/g, " ")
        .trim();

    if (
        cleanedSearch.length >= 2 ||
        maxPrice !== null ||
        norm.includes("san pham") ||
        norm.includes("tu van") ||
        norm.includes("mua")
    ) {
        let products = await lookupProducts({
            keyword: cleanedSearch.length >= 2 ? cleanedSearch : null,
            maxPrice
        });

        // Nếu lọc kèm từ khóa dư không ra kết quả nhưng có mức giá, thử lọc chỉ theo giá
        if (products.length === 0 && maxPrice !== null) {
            products = await lookupProducts({
                keyword: null,
                maxPrice
            });
        }

        if (products.length > 0) {
            return {
                intent: "PRODUCT_SEARCH",
                text: `Mình tìm thấy ${products.length} sản phẩm phù hợp cho bạn:`,
                quickReplies: DEFAULT_QUICK_REPLIES,
                cards: products
            };
        }

        // Nếu chưa khớp theo 1 chuỗi đơn, thử tách nhiều sản phẩm trong cùng câu
        const catalog = await lookupProducts({ maxPrice });
        const matchedItems = matchProductsInSentence(norm, catalog);
        if (matchedItems.length > 0) {
            const isBuyIntent = /\b(lay|dat|mua|chot|them vao gio|gio hang)\b/.test(norm);
            if (isBuyIntent) {
                const cartResult = await buildCartLink({
                    items: matchedItems.map((m) => ({
                        productId: m.product.ProductID,
                        quantity: m.quantity
                    })),
                    psid: conversation?.MessengerPSID || null
                });

                if (cartResult.cartUrl) {
                    const lines = cartResult.items.map(
                        (i) => `• ${i.ProductName} (x${i.Quantity}): ${formatCurrency(i.Price * i.Quantity)}`
                    );
                    return {
                        intent: "CART_LINK",
                        text:
                            `Dạ, mình đã chuẩn bị sẵn giỏ hàng cho bạn:\n` +
                            `${lines.join("\n")}\n` +
                            `Tổng tạm tính: ${formatCurrency(cartResult.totalEstimated)}`,
                        quickReplies: DEFAULT_QUICK_REPLIES,
                        cards: matchedItems.map((m) => m.product),
                        cartUrl: cartResult.cartUrl
                    };
                }
            }

            return {
                intent: "PRODUCT_SEARCH",
                text: `Mình tìm thấy ${matchedItems.length} sản phẩm bạn đang quan tâm:`,
                quickReplies: DEFAULT_QUICK_REPLIES,
                cards: matchedItems.map((m) => m.product)
            };
        }

        return {
            intent: "PRODUCT_SEARCH",
            text: "Hiện tại mình chưa tìm thấy sản phẩm khớp với yêu cầu của bạn. Bạn thử tìm theo danh mục hoặc từ khóa khác nhé!",
            quickReplies: DEFAULT_QUICK_REPLIES,
            cards: []
        };
    }

    return {
        intent: "GENERAL",
        text: "Mình chưa hiểu rõ ý bạn lắm. Bạn có thể chọn nhanh một trong các hỗ trợ bên dưới hoặc nhắn tên sản phẩm / mã đơn hàng để mình kiểm tra giúp nhé!",
        quickReplies: DEFAULT_QUICK_REPLIES,
        cards: []
    };
};

// =====================================
// GEMINI AI + FUNCTION CALLING HANDLER
// =====================================

const GEMINI_TOOLS = [
    {
        functionDeclarations: [
            {
                name: "search_products",
                description:
                    "Tìm kiếm và tư vấn sản phẩm từ cơ sở dữ liệu cửa hàng theo từ khóa, mã danh mục hoặc giá tối đa (VNĐ).",
                parameters: {
                    type: "OBJECT",
                    properties: {
                        keyword: {
                            type: "STRING",
                            description: "Từ khóa tên sản phẩm (ví dụ: áo, giày, tai nghe)"
                        },
                        categoryId: {
                            type: "INTEGER",
                            description: "ID danh mục nếu biết"
                        },
                        maxPrice: {
                            type: "NUMBER",
                            description: "Giá tối đa tính bằng VNĐ (ví dụ: 500000)"
                        }
                    }
                }
            },
            {
                name: "list_categories",
                description: "Lấy danh sách tất cả danh mục sản phẩm đang hoạt động của cửa hàng.",
                parameters: { type: "OBJECT", properties: {} }
            },
            {
                name: "get_policies",
                description:
                    "Tra cứu các chính sách bán hàng (bảo hành, đổi trả, vận chuyển, thanh toán) của cửa hàng.",
                parameters: {
                    type: "OBJECT",
                    properties: {
                        keyword: {
                            type: "STRING",
                            description: "Từ khóa chính sách cần tìm"
                        }
                    }
                }
            },
            {
                name: "track_order",
                description:
                    "Tra cứu trạng thái đơn hàng theo mã đơn hàng và số điện thoại (hoặc 4 số cuối SĐT) để xác thực.",
                parameters: {
                    type: "OBJECT",
                    properties: {
                        orderCode: {
                            type: "STRING",
                            description: "Mã đơn hàng, ví dụ ORD-2026001"
                        },
                        phone: {
                            type: "STRING",
                            description: "Số điện thoại hoặc 4 số cuối SĐT người nhận hàng"
                        }
                    },
                    required: ["orderCode"]
                }
            },
            {
                name: "create_cart_link",
                description:
                    "Tạo đường dẫn giỏ hàng (cartUrl) chứa sẵn các sản phẩm và số lượng khách hàng muốn mua để khách bấm vào mở giỏ hàng trên website.",
                parameters: {
                    type: "OBJECT",
                    properties: {
                        items: {
                            type: "ARRAY",
                            description: "Danh sách sản phẩm khách chọn",
                            items: {
                                type: "OBJECT",
                                properties: {
                                    productId: {
                                        type: "INTEGER",
                                        description: "ID sản phẩm (ProductID)"
                                    },
                                    quantity: {
                                        type: "INTEGER",
                                        description: "Số lượng muốn mua (mặc định 1)"
                                    }
                                },
                                required: ["productId"]
                            }
                        }
                    },
                    required: ["items"]
                }
            }
        ]
    }
];

const SYSTEM_INSTRUCTION =
    "Bạn là trợ lý bán hàng thân thiện, chuyên nghiệp của cửa hàng Calm & Focus (sản phẩm hỗ trợ tập trung và ADHD). " +
    "Nhiệm vụ của bạn là tư vấn sản phẩm, giải đáp chính sách bán hàng và hỗ trợ tra cứu đơn hàng bằng tiếng Việt. " +
    "QUY TẮC BẮT BUỘC: " +
    "1) Luôn gọi các hàm công cụ (search_products, list_categories, get_policies, track_order, create_cart_link) để lấy dữ liệu thật từ hệ thống trước khi trả lời về sản phẩm, giá, tồn kho, chính sách hoặc đơn hàng. " +
    "2) Tuyệt đối không tự bịa ra tên sản phẩm, giá tiền, chính sách hoặc trạng thái đơn hàng. " +
    "3) Khi khách hàng muốn mua, đặt hàng hoặc thêm một hoặc nhiều sản phẩm vào giỏ, hãy gọi search_products (nếu chưa có ProductID) rồi gọi create_cart_link để tạo link giỏ hàng cho khách. " +
    "4) Nếu track_order trả về requiresVerification=true, hãy lịch sự yêu cầu khách cung cấp thêm 4 số cuối SĐT nhận hàng. " +
    "5) Trả lời ngắn gọn, rõ ràng, dễ đọc trên khung chat.";

const normalizeSchemaForOpenAI = (schema) => {
    if (!schema || typeof schema !== "object") return schema;
    const next = { ...schema };
    if (typeof next.type === "string") {
        next.type = next.type.toLowerCase();
    }
    if (next.properties) {
        next.properties = Object.fromEntries(
            Object.entries(next.properties).map(([k, v]) => [k, normalizeSchemaForOpenAI(v)])
        );
    }
    if (next.items) {
        next.items = normalizeSchemaForOpenAI(next.items);
    }
    return next;
};

const GROQ_TOOLS = GEMINI_TOOLS[0].functionDeclarations.map((fn) => ({
    type: "function",
    function: {
        name: fn.name,
        description: fn.description,
        parameters: normalizeSchemaForOpenAI(fn.parameters)
    }
}));

const executeToolCall = async (name, args, conversation, state) => {
    if (name === "search_products") {
        state.detectedIntent = "PRODUCT_SEARCH";
        const items = await lookupProducts(args || {});
        if (items.length > 0) {
            const existingIds = new Set(state.collectedCards.map((c) => c.ProductID));
            state.collectedCards.push(...items.filter((i) => !existingIds.has(i.ProductID)));
        }
        return { products: items };
    }
    if (name === "list_categories") {
        state.detectedIntent = "PRODUCT_SEARCH";
        return { categories: await lookupCategories() };
    }
    if (name === "get_policies") {
        state.detectedIntent = "POLICY_LOOKUP";
        return { policies: await lookupPolicies(args || {}) };
    }
    if (name === "track_order") {
        state.detectedIntent = "ORDER_TRACKING";
        return await lookupOrder({
            orderCode: args?.orderCode,
            phone: args?.phone,
            conversationCustomerId: conversation?.CustomerID
        });
    }
    if (name === "create_cart_link") {
        state.detectedIntent = "CART_LINK";
        const res = await buildCartLink({
            items: args?.items || [],
            psid: conversation?.MessengerPSID || null
        });
        if (res.cartUrl) {
            state.collectedCartUrl = res.cartUrl;
        }
        return res;
    }
    return {};
};

const GROQ_FALLBACK_MODELS = [
    ...new Set([
        process.env.GROQ_MODEL || "openai/gpt-oss-120b",
        "openai/gpt-oss-20b",
        "qwen/qwen3.8-27b"
    ])
];

const callGroqAPI = async (messages, model) => {
    const apiKey = process.env.GROQ_API_KEY;
    const url = "https://api.groq.com/openai/v1/chat/completions";

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`
            },
            signal: controller.signal,
            body: JSON.stringify({
                model,
                messages,
                tools: GROQ_TOOLS,
                tool_choice: "auto",
                temperature: 0.4,
                max_tokens: 600
            })
        });

        if (!response.ok) {
            const errText = await response.text();
            const err = new Error(`Groq API HTTP ${response.status}: ${errText}`);
            err.status = response.status;
            throw err;
        }

        return await response.json();
    } finally {
        clearTimeout(timeoutId);
    }
};

const handleWithGroq = async (messageText, recentMessages, conversation) => {
    let lastError = null;

    for (const model of GROQ_FALLBACK_MODELS) {
        const messages = [
            { role: "system", content: SYSTEM_INSTRUCTION },
            ...recentMessages.map((msg) => ({
                role: msg.SenderType === "CUSTOMER" ? "user" : "assistant",
                content: msg.MessageText
            })),
            { role: "user", content: messageText }
        ];

        const state = {
            collectedCards: [],
            collectedCartUrl: null,
            detectedIntent: "GENERAL"
        };

        try {
            for (let step = 0; step < 3; step++) {
                const data = await callGroqAPI(messages, model);
                const choiceMessage = data.choices?.[0]?.message;
                if (!choiceMessage) {
                    throw new Error("Groq trả về phản hồi rỗng.");
                }

                const toolCalls = choiceMessage.tool_calls || [];
                if (toolCalls.length === 0) {
                    const textPart = (choiceMessage.content || "").trim();
                    if (!textPart) {
                        throw new Error("Groq trả về nội dung rỗng.");
                    }
                    return {
                        intent: state.detectedIntent,
                        text: textPart,
                        quickReplies: DEFAULT_QUICK_REPLIES,
                        cards: state.collectedCards.slice(0, 6),
                        cartUrl: state.collectedCartUrl
                    };
                }

                messages.push(choiceMessage);

                for (const tc of toolCalls) {
                    let parsedArgs = {};
                    try {
                        parsedArgs = tc.function?.arguments ? JSON.parse(tc.function.arguments) : {};
                    } catch {
                        parsedArgs = {};
                    }

                    const resultData = await executeToolCall(
                        tc.function?.name,
                        parsedArgs,
                        conversation,
                        state
                    );

                    messages.push({
                        role: "tool",
                        tool_call_id: tc.id,
                        content: JSON.stringify(resultData)
                    });
                }
            }
            throw new Error("Vượt quá số vòng lặp tool call của Groq.");
        } catch (error) {
            lastError = error;
            if (error.status === 404) {
                console.warn(`Groq model ${model} not accessible, trying next fallback...`);
                continue;
            }
            throw error;
        }
    }

    throw lastError || new Error("Không có Groq model khả dụng.");
};

const callGeminiAPI = async (contents) => {
    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify({
                systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
                contents,
                tools: GEMINI_TOOLS,
                generationConfig: {
                    temperature: 0.4,
                    maxOutputTokens: 600
                }
            })
        });

        if (!response.ok) {
            const errText = await response.text();
            throw new Error(`Gemini API HTTP ${response.status}: ${errText}`);
        }

        return await response.json();
    } finally {
        clearTimeout(timeoutId);
    }
};

const handleWithGemini = async (messageText, recentMessages, conversation) => {
    const contents = recentMessages.map((msg) => ({
        role: msg.SenderType === "CUSTOMER" ? "user" : "model",
        parts: [{ text: msg.MessageText }]
    }));
    contents.push({ role: "user", parts: [{ text: messageText }] });

    const state = {
        collectedCards: [],
        collectedCartUrl: null,
        detectedIntent: "GENERAL"
    };

    for (let step = 0; step < 3; step++) {
        const data = await callGeminiAPI(contents);
        const candidate = data.candidates?.[0];
        const parts = candidate?.content?.parts || [];

        const functionCalls = parts.filter((p) => p.functionCall);
        if (functionCalls.length === 0) {
            const textPart = parts.map((p) => p.text).filter(Boolean).join("\n").trim();
            if (!textPart) {
                throw new Error("Gemini trả về nội dung rỗng.");
            }
            return {
                intent: state.detectedIntent,
                text: textPart,
                quickReplies: DEFAULT_QUICK_REPLIES,
                cards: state.collectedCards.slice(0, 6),
                cartUrl: state.collectedCartUrl
            };
        }

        contents.push({ role: "model", parts });

        const functionResponses = [];
        for (const fcPart of functionCalls) {
            const { name, args } = fcPart.functionCall;
            const resultData = await executeToolCall(name, args, conversation, state);

            functionResponses.push({
                functionResponse: {
                    name,
                    response: resultData || {}
                }
            });
        }

        contents.push({ role: "user", parts: functionResponses });
    }

    throw new Error("Vượt quá số vòng lặp tool call của Gemini.");
};

// =====================================
// MAIN ENTRY POINT
// =====================================

const processIncomingMessage = async ({
    psid = null,
    sessionId = null,
    customerId = null,
    channel = null,
    messageText = "",
    payload = null
}) => {
    const cleanText = (messageText || "").trim();
    if (!cleanText && !payload) {
        throw new Error("Tin nhắn không được để trống!");
    }

    const conversation = await conversationService.findOrCreateConversation({
        psid,
        sessionId,
        customerId,
        channel
    });

    // Lấy ngữ cảnh trước khi lưu tin nhắn mới
    const recentMessages = await conversationService.getRecentMessages(
        conversation.ConversationID,
        8
    );

    await conversationService.saveMessage({
        conversationId: conversation.ConversationID,
        senderType: "CUSTOMER",
        messageText: cleanText || payload,
        payload: payload ? { quickReplyPayload: payload } : null
    });

    let reply = null;

    if (payload) {
        reply = await handleQuickPayload(payload, conversation);
    }

    if (!reply) {
        const groqKey = process.env.GROQ_API_KEY;
        const hasValidGroqKey = groqKey && !groqKey.startsWith("your_");
        const geminiKey = process.env.GEMINI_API_KEY;
        const hasValidGeminiKey = geminiKey && !geminiKey.startsWith("your_");

        if (hasValidGroqKey) {
            try {
                reply = await handleWithGroq(cleanText, recentMessages, conversation);
            } catch (error) {
                console.warn("Groq fallback triggered:", error.message);
            }
        }

        if (!reply && hasValidGeminiKey) {
            try {
                reply = await handleWithGemini(cleanText, recentMessages, conversation);
            } catch (error) {
                console.warn("Gemini fallback triggered:", error.message);
            }
        }

        if (!reply) {
            reply = await handleRuleBased(cleanText, conversation);
        }
    }

    const savedBotMessage = await conversationService.saveMessage({
        conversationId: conversation.ConversationID,
        senderType: "BOT",
        messageText: reply.text,
        intent: reply.intent,
        payload: {
            quickReplies: reply.quickReplies || [],
            cards: reply.cards || [],
            cartUrl: reply.cartUrl || null
        }
    });

    return {
        conversationId: conversation.ConversationID,
        message: savedBotMessage,
        reply
    };
};

module.exports = {
    processIncomingMessage,
    lookupProducts,
    lookupPolicies,
    lookupOrder
};

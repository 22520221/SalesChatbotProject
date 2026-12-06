const express = require("express");
const cors = require("cors");
const path = require("path");

const healthRoutes = require("./routes/healthRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const productRoutes = require("./routes/productRoutes");
const customerRoutes = require("./routes/customerRoutes");
const customerAuthRoutes = require("./routes/customerAuthRoutes");
const customerAddressRoutes = require("./routes/customerAddressRoutes");
const addressRoutes = require("./routes/addressRoutes");
const orderRoutes = require("./routes/orderRoutes");
const orderItemRoutes = require("./routes/orderItemRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const authRoutes = require("./routes/authRoutes");
const policyRoutes = require("./routes/policyRoutes");
const dashboardRoutes = require('./routes/dashboardRoutes');
const conversationRoutes = require('./routes/conversationRoutes');
const chatbotRoutes = require("./routes/chatbotRoutes");
const webhookRoutes = require("./routes/webhookRoutes");
const checkoutRoutes = require("./routes/checkoutRoutes");

const { verifyToken, authorizeAdmin } = require("./middlewares/authMiddleware");

const app = express();

app.use(cors());
app.use(
    express.json({
        verify: (req, res, buf) => {
            req.rawBody = buf;
        }
    })
);
app.use("/images", express.static(path.join(__dirname, "../public/images")));

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "SalesChatbotProject API is running!"
    });
});

app.get("/privacy-policy", (req, res) => {
    res.sendFile(path.join(__dirname, "../public/privacy-policy.html"));
});

app.get("/data-deletion", (req, res) => {
    res.sendFile(path.join(__dirname, "../public/data-deletion.html"));
});

// API routes
app.use("/api/health", healthRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/customers/me/addresses", customerAddressRoutes);
app.use("/api/customers", customerAuthRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/addresses", addressRoutes);
app.use("/api/orders", verifyToken, authorizeAdmin, orderRoutes);
app.use("/api/order-items", verifyToken, authorizeAdmin, orderItemRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/auth", authRoutes);   
app.use("/api/policies", policyRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/conversations', conversationRoutes);
app.use("/api/chatbot", chatbotRoutes);
app.use("/api/webhook", webhookRoutes);
app.use("/api/checkout", checkoutRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found!"
    });
});

module.exports = app;



const jwt = require("jsonwebtoken");

const verifyCustomerToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Vui lòng cung cấp JWT Token!"
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (
            !decoded.customerId ||
            decoded.role !== "customer"
        ) {
            return res.status(403).json({
                success: false,
                message: "Token không có quyền truy cập dành cho khách hàng!"
            });
        }

        req.customer = {
            customerId: decoded.customerId,
            role: decoded.role
        };

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "JWT Token không hợp lệ hoặc đã hết hạn!"
        });
    }
};

module.exports = {
    verifyCustomerToken
};

const checkoutService = require("../services/checkoutService");

// Kiểm tra số nguyên dương hợp lệ
const isPositiveInt = (value) => {
    return Number.isInteger(value)
        && value > 0
        && value <= 2147483647;
};

// POST: Tạo đơn hàng thanh toán mô phỏng
const createCheckout = async (req, res) => {
    try {
        const customerId = req.customer.customerId;

        const {
            AddressID,
            Items,
            Note
        } = req.body || {};

        // 1. Kiểm tra địa chỉ
        if (!isPositiveInt(AddressID)) {
            return res.status(400).json({
                success: false,
                message: "AddressID phải là số nguyên dương!"
            });
        }

        // 2. Kiểm tra danh sách sản phẩm
        if (!Array.isArray(Items) || Items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Giỏ hàng không được để trống!"
            });
        }

        // 3. Kiểm tra từng sản phẩm
        for (const item of Items) {
            if (!item || !isPositiveInt(item.ProductID)) {
                return res.status(400).json({
                    success: false,
                    message: "ProductID không hợp lệ!"
                });
            }

            if (!isPositiveInt(item.Quantity)) {
                return res.status(400).json({
                    success: false,
                    message: "Quantity phải là số nguyên dương!"
                });
            }
        }

        // 4. Kiểm tra ghi chú
        if (
            Note !== undefined &&
            Note !== null &&
            (
                typeof Note !== "string" ||
                Note.trim().length > 500
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Ghi chú tối đa 500 ký tự!"
            });
        }

        // 5. Tạo đơn hàng
        const order = await checkoutService.createCheckout(
            customerId,
            {
                AddressID,
                Items,
                Note: Note?.trim() || null
            }
        );

        return res.status(201).json({
            success: true,
            message: "Tạo đơn hàng thành công!",
            data: order
        });

    } catch (error) {
        console.error("Checkout error:", error.message);

        const businessErrors = {
            INVALID_ADDRESS: {
                status: 400,
                message: "Địa chỉ giao hàng không hợp lệ!"
            },
            ADDRESS_TOO_LONG: {
                status: 400,
                message: "Địa chỉ giao hàng quá dài!"
            },
            INVALID_QUANTITY: {
                status: 400,
                message: "Số lượng sản phẩm không hợp lệ!"
            },
            PRODUCT_UNAVAILABLE: {
                status: 409,
                message: "Sản phẩm không tồn tại, ngừng kinh doanh hoặc không đủ tồn kho!"
            }
        };

        if (Object.hasOwn(businessErrors, error.message)) {
            const businessError = businessErrors[error.message];

            return res.status(businessError.status).json({
                success: false,
                message: businessError.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi tạo đơn hàng!"
        });
    }
};

// GET /api/checkout/:id
const getCheckoutById = async (req, res) => {
    try {
        const customerId = req.customer.customerId;
        const orderId = Number(req.params.id);

        if (!isPositiveInt(orderId)) {
            return res.status(400).json({
                success: false,
                message: "OrderID phải là số nguyên dương!"
            });
        }

        const order = await checkoutService.getCheckoutById(
            customerId,
            orderId
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy đơn hàng!"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Lấy thông tin thanh toán thành công!",
            data: order
        });

    } catch (error) {
        console.error("Get checkout error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi khi lấy thông tin thanh toán!"
        });
    }
};

// POST /api/checkout/:id/pay
const simulatePayment = async (req, res) => {
    try {
        const customerId = req.customer.customerId;
        const orderId = Number(req.params.id);

        if (!isPositiveInt(orderId)) {
            return res.status(400).json({
                success: false,
                message: "OrderID phải là số nguyên dương!"
            });
        }

        const result = await checkoutService.simulatePayment(
            customerId,
            orderId
        );

        return res.status(200).json({
            success: true,
            message: "Thanh toán mô phỏng thành công!",
            data: result
        });

    } catch (error) {
        if (error.message === "ORDER_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy đơn hàng!"
            });
        }

        if (error.message === "ORDER_NOT_PAYABLE") {
            return res.status(409).json({
                success: false,
                message: "Đơn hàng không thể thanh toán!"
            });
        }

        if (error.message === "INVALID_PAYMENT") {
            return res.status(409).json({
                success: false,
                message: "Thông tin thanh toán không hợp lệ!"
            });
        }

        console.error("Simulate payment error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi khi xử lý thanh toán!"
        });
    }
};

module.exports = {
    createCheckout,
    getCheckoutById,
    simulatePayment
};
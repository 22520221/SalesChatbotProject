const { sql, connectDB } = require("../config/database");
const { randomUUID } = require("crypto");

// Tạo đơn hàng thanh toán mô phỏng
const createCheckout = async (customerId, data) => {
    const pool = await connectDB();
    const transaction = new sql.Transaction(pool);

    let transactionStarted = false;

    try {
        await transaction.begin();
        transactionStarted = true;

        // 1. Kiểm tra địa chỉ giao hàng
        const addressResult = await new sql.Request(transaction)
            .input("AddressID", sql.Int, data.AddressID)
            .input("CustomerID", sql.Int, customerId)
            .query(`
                SELECT *
                FROM dbo.Addresses
                WHERE AddressID = @AddressID
                  AND CustomerID = @CustomerID
            `);

        if (addressResult.recordset.length === 0) {
            throw new Error("INVALID_ADDRESS");
        }

        const address = addressResult.recordset[0];

        const shippingAddress = [
            address.AddressDetail,
            address.Ward,
            address.District,
            address.Province
        ].filter(Boolean).join(", ");

        if (shippingAddress.length > 700) {
            throw new Error("ADDRESS_TOO_LONG");
        }

        // 2. Gộp sản phẩm trùng nhau
        const itemMap = new Map();

        for (const item of data.Items) {
            const quantity =
                (itemMap.get(item.ProductID) || 0)
                + item.Quantity;

            if (quantity > 2147483647) {
                throw new Error("INVALID_QUANTITY");
            }

            itemMap.set(item.ProductID, quantity);
        }

        const items = Array.from(
            itemMap,
            ([ProductID, Quantity]) => ({
                ProductID,
                Quantity
            })
        ).sort((a, b) => a.ProductID - b.ProductID);

        const orderItems = [];

        // 3. Kiểm tra sản phẩm và trừ tồn kho
        for (const item of items) {
            const productResult =
                await new sql.Request(transaction)
                    .input("ProductID", sql.Int, item.ProductID)
                    .input("Quantity", sql.Int, item.Quantity)
                    .query(`
                        UPDATE dbo.Products
                        SET
                            StockQuantity =
                                StockQuantity - @Quantity,
                            UpdatedAt = SYSDATETIME()
                        OUTPUT
                            INSERTED.ProductID,
                            INSERTED.ProductName,
                            INSERTED.Price
                        WHERE ProductID = @ProductID
                          AND IsActive = 1
                          AND StockQuantity >= @Quantity
                    `);

            if (productResult.recordset.length === 0) {
                throw new Error("PRODUCT_UNAVAILABLE");
            }

            const product = productResult.recordset[0];

            orderItems.push({
                ProductID: product.ProductID,
                ProductName: product.ProductName,
                UnitPrice: product.Price,
                Quantity: item.Quantity
            });
        }

        // 4. Tạo mã đơn hàng
        const orderCode =
            "ORD-" +
            randomUUID()
                .replace(/-/g, "")
                .slice(0, 24)
                .toUpperCase();

        // 5. Tạo đơn hàng
        const orderResult =
            await new sql.Request(transaction)
                .input("OrderCode", sql.VarChar(30), orderCode)
                .input("CustomerID", sql.Int, customerId)
                .input("AddressID", sql.Int, data.AddressID)
                .input(
                    "RecipientName",
                    sql.NVarChar(150),
                    address.RecipientName
                )
                .input(
                    "RecipientPhone",
                    sql.NVarChar(20),
                    address.Phone
                )
                .input(
                    "ShippingAddress",
                    sql.NVarChar(700),
                    shippingAddress
                )
                .input(
                    "Note",
                    sql.NVarChar(500),
                    data.Note || null
                )
                .query(`
                    INSERT INTO dbo.Orders (
                        OrderCode,
                        CustomerID,
                        AddressID,
                        RecipientName,
                        RecipientPhone,
                        ShippingAddress,
                        TotalAmount,
                        OrderSource,
                        PaymentMethod,
                        OrderStatus,
                        PaymentStatus,
                        Note,
                        StockDeducted
                    )
                    OUTPUT INSERTED.OrderID
                    VALUES (
                        @OrderCode,
                        @CustomerID,
                        @AddressID,
                        @RecipientName,
                        @RecipientPhone,
                        @ShippingAddress,
                        0,
                        'WEBSITE',
                        'SANDBOX',
                        'PENDING',
                        'UNPAID',
                        @Note,
                        1
                    )
                `);

        const orderId =
            orderResult.recordset[0].OrderID;

        // 6. Thêm sản phẩm vào đơn hàng
        for (const item of orderItems) {
            await new sql.Request(transaction)
                .input("OrderID", sql.Int, orderId)
                .input("ProductID", sql.Int, item.ProductID)
                .input(
                    "ProductName",
                    sql.NVarChar(200),
                    item.ProductName
                )
                .input(
                    "UnitPrice",
                    sql.Decimal(18, 2),
                    item.UnitPrice
                )
                .input("Quantity", sql.Int, item.Quantity)
                .query(`
                    INSERT INTO dbo.OrderItems (
                        OrderID,
                        ProductID,
                        ProductName,
                        UnitPrice,
                        Quantity
                    )
                    VALUES (
                        @OrderID,
                        @ProductID,
                        @ProductName,
                        @UnitPrice,
                        @Quantity
                    )
                `);
        }

        // 7. Cập nhật tổng tiền từ OrderItems
        await new sql.Request(transaction)
            .input("OrderID", sql.Int, orderId)
            .query(`
                UPDATE dbo.Orders
                SET TotalAmount = (
                    SELECT ISNULL(SUM(Subtotal), 0)
                    FROM dbo.OrderItems
                    WHERE OrderID = @OrderID
                )
                WHERE OrderID = @OrderID
            `);

        // 8. Tạo mã thanh toán mô phỏng
        const paymentCode =
            "PAY-" + randomUUID().toUpperCase();

        // 9. Tạo bản ghi thanh toán
        await new sql.Request(transaction)
            .input("OrderID", sql.Int, orderId)
            .input(
                "PaymentCode",
                sql.VarChar(100),
                paymentCode
            )
            .query(`
                INSERT INTO dbo.Payments (
                    OrderID,
                    PaymentCode,
                    PaymentMethod,
                    Amount,
                    PaymentStatus
                )
                SELECT
                    OrderID,
                    @PaymentCode,
                    'SANDBOX',
                    TotalAmount,
                    'PENDING'
                FROM dbo.Orders
                WHERE OrderID = @OrderID
            `);

        // 10. Lấy thông tin đơn hàng vừa tạo
        const result = await new sql.Request(transaction)
            .input("OrderID", sql.Int, orderId)
            .query(`
                SELECT
                    OrderID,
                    OrderCode,
                    CustomerID,
                    TotalAmount,
                    PaymentMethod,
                    OrderStatus,
                    PaymentStatus
                FROM dbo.Orders
                WHERE OrderID = @OrderID
            `);

        await transaction.commit();
        transactionStarted = false;

        return {
            ...result.recordset[0],
            PaymentCode: paymentCode
        };

    } catch (error) {
        if (transactionStarted) {
            try {
                await transaction.rollback();
            } catch (rollbackError) {
                console.error(
                    "Checkout rollback error:",
                    rollbackError.message
                );
            }
        }

        throw error;
    }
};

// Lấy thông tin đơn hàng để thanh toán
const getCheckoutById = async (customerId, orderId) => {
    const pool = await connectDB();

    const result = await pool.request()
        .input("CustomerID", sql.Int, customerId)
        .input("OrderID", sql.Int, orderId)
        .query(`
            SELECT TOP 1
                o.OrderID,
                o.OrderCode,
                o.CustomerID,
                o.RecipientName,
                o.RecipientPhone,
                o.ShippingAddress,
                o.TotalAmount,
                o.OrderStatus,
                o.PaymentMethod,
                o.PaymentStatus,
                o.OrderDate,
                p.PaymentID,
                p.PaymentCode,
                p.Amount AS PaymentAmount,
                p.PaymentStatus AS TransactionStatus,
                p.TransactionReference,
                p.PaidAt
            FROM dbo.Orders o
            INNER JOIN dbo.Payments p
                ON o.OrderID = p.OrderID
            WHERE o.OrderID = @OrderID
              AND o.CustomerID = @CustomerID
              AND o.PaymentMethod = 'SANDBOX'
              AND p.PaymentMethod = 'SANDBOX'
            ORDER BY p.PaymentID DESC
        `);

    return result.recordset[0] || null;
};

// Xác nhận thanh toán mô phỏng
const simulatePayment = async (customerId, orderId) => {
    const pool = await connectDB();
    const transaction = new sql.Transaction(pool);

    let started = false;

    try {
        await transaction.begin();
        started = true;

        // 1. Kiểm tra và khóa đơn hàng
        const orderResult = await new sql.Request(transaction)
            .input("OrderID", sql.Int, orderId)
            .input("CustomerID", sql.Int, customerId)
            .query(`
                SELECT *
                FROM dbo.Orders WITH (UPDLOCK, HOLDLOCK)
                WHERE OrderID = @OrderID
                  AND CustomerID = @CustomerID
            `);

        const order = orderResult.recordset[0];

        if (!order) {
            throw new Error("ORDER_NOT_FOUND");
        }

        // 2. Kiểm tra điều kiện thanh toán
        if (
            order.PaymentMethod !== "SANDBOX" ||
            order.OrderStatus !== "PENDING" ||
            order.PaymentStatus !== "UNPAID" ||
            !order.StockDeducted
        ) {
            throw new Error("ORDER_NOT_PAYABLE");
        }

        // 3. Kiểm tra bản ghi thanh toán
        const paymentResult = await new sql.Request(transaction)
            .input("OrderID", sql.Int, orderId)
            .query(`
                SELECT
                    p.PaymentID,
                    p.PaymentCode,
                    p.PaymentStatus,
                    CASE
                        WHEN p.Amount = o.TotalAmount THEN 1
                        ELSE 0
                    END AS AmountMatches
                FROM dbo.Payments p WITH (UPDLOCK, HOLDLOCK)
                INNER JOIN dbo.Orders o
                    ON p.OrderID = o.OrderID
                WHERE p.OrderID = @OrderID
                  AND p.PaymentMethod = 'SANDBOX'
            `);

        if (paymentResult.recordset.length !== 1) {
            throw new Error("INVALID_PAYMENT");
        }

        const payment = paymentResult.recordset[0];

        if (
            payment.PaymentStatus !== "PENDING" ||
            payment.AmountMatches !== 1
        ) {
            throw new Error("INVALID_PAYMENT");
        }

        // 4. Tạo mã giao dịch mô phỏng
        const transactionReference =
            "SANDBOX-" + randomUUID().toUpperCase();

        // 5. Cập nhật bảng Payments
        await new sql.Request(transaction)
            .input("PaymentID", sql.Int, payment.PaymentID)
            .input(
                "TransactionReference",
                sql.NVarChar(400),
                transactionReference
            )
            .query(`
                UPDATE dbo.Payments
                SET
                    PaymentStatus = 'SUCCESS',
                    TransactionReference = @TransactionReference,
                    PaidAt = SYSDATETIME()
                WHERE PaymentID = @PaymentID
            `);

        // 6. Cập nhật bảng Orders
        await new sql.Request(transaction)
            .input("OrderID", sql.Int, orderId)
            .query(`
                UPDATE dbo.Orders
                SET
                    PaymentStatus = 'PAID',
                    OrderStatus = 'CONFIRMED'
                WHERE OrderID = @OrderID
            `);

        // 7. Lấy kết quả thanh toán
        const result = await new sql.Request(transaction)
            .input("OrderID", sql.Int, orderId)
            .input("PaymentID", sql.Int, payment.PaymentID)
            .query(`
                SELECT
                    o.OrderID,
                    o.OrderCode,
                    o.CustomerID,
                    o.TotalAmount,
                    o.PaymentMethod,
                    o.OrderStatus,
                    o.PaymentStatus,
                    p.PaymentCode,
                    p.PaymentStatus AS TransactionStatus,
                    p.TransactionReference,
                    p.PaidAt
                FROM dbo.Orders o
                INNER JOIN dbo.Payments p
                    ON o.OrderID = p.OrderID
                WHERE o.OrderID = @OrderID
                  AND p.PaymentID = @PaymentID
            `);

        await transaction.commit();
        started = false;

        return result.recordset[0];

    } catch (error) {
        if (started) {
            try {
                await transaction.rollback();
            } catch (rollbackError) {
                console.error(
                    "Rollback payment error:",
                    rollbackError
                );
            }
        }

        throw error;
    }
};

module.exports = {
    createCheckout,
    getCheckoutById,
    simulatePayment
};
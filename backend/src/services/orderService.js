const { sql, connectDB } = require("../config/database");

// Lấy danh sách đơn hàng
const getAllOrders = async (filters = {}) => {
    const pool = await connectDB();

    let query = `
        SELECT
            o.*,
            c.FullName AS CustomerName,
            c.Email AS CustomerEmail
        FROM dbo.Orders o
        INNER JOIN dbo.Customers c
            ON o.CustomerID = c.CustomerID
        WHERE 1 = 1
    `;

    const request = pool.request();

    if (filters.customerId) {
        query += " AND o.CustomerID = @CustomerID";
        request.input("CustomerID", sql.Int, filters.customerId);
    }

    if (filters.orderStatus) {
        query += " AND o.OrderStatus = @OrderStatus";
        request.input("OrderStatus", sql.VarChar(30), filters.orderStatus);
    }

    if (filters.paymentStatus) {
        query += " AND o.PaymentStatus = @PaymentStatus";
        request.input("PaymentStatus", sql.VarChar(30), filters.paymentStatus);
    }

    if (filters.orderSource) {
        query += " AND o.OrderSource = @OrderSource";
        request.input("OrderSource", sql.VarChar(20), filters.orderSource);
    }

    if (filters.search) {
        query += `
            AND (
                o.OrderCode LIKE @Search
                OR o.RecipientName LIKE @Search
                OR o.RecipientPhone LIKE @Search
            )
        `;
        request.input("Search", sql.NVarChar(200), `%${filters.search}%`);
    }

    query += " ORDER BY o.OrderDate DESC, o.OrderID DESC";

    const result = await request.query(query);
    return result.recordset;
};

// Lấy đơn hàng theo ID
const getOrderById = async (id) => {
    const pool = await connectDB();

    const result = await pool.request()
        .input("OrderID", sql.Int, id)
        .query(`
            SELECT
                o.*,
                c.FullName AS CustomerName,
                c.Email AS CustomerEmail
            FROM dbo.Orders o
            INNER JOIN dbo.Customers c
                ON o.CustomerID = c.CustomerID
            WHERE o.OrderID = @OrderID
        `);

    return result.recordset[0] || null;
};

// Lấy đơn hàng theo mã
const getOrderByCode = async (orderCode) => {
    const pool = await connectDB();

    const result = await pool.request()
        .input("OrderCode", sql.VarChar(30), orderCode)
        .query(`
            SELECT *
            FROM dbo.Orders
            WHERE OrderCode = @OrderCode
        `);

    return result.recordset[0] || null;
};

// Tạo đơn hàng
const createOrder = async (orderData) => {
    const pool = await connectDB();

    const result = await pool.request()
        .input("OrderCode", sql.VarChar(30), orderData.OrderCode)
        .input("CustomerID", sql.Int, orderData.CustomerID)
        .input("AddressID", sql.Int, orderData.AddressID)
        .input("RecipientName", sql.NVarChar(150), orderData.RecipientName)
        .input("RecipientPhone", sql.NVarChar(20), orderData.RecipientPhone)
        .input("ShippingAddress", sql.NVarChar(700), orderData.ShippingAddress)
        .input("TotalAmount", sql.Decimal(18, 2), orderData.TotalAmount)
        .input("OrderSource", sql.VarChar(20), orderData.OrderSource || "WEBSITE")
        .input("PaymentMethod", sql.VarChar(30), orderData.PaymentMethod || "COD")
        .input("OrderStatus", sql.VarChar(30), orderData.OrderStatus || "PENDING")
        .input("PaymentStatus", sql.VarChar(30), orderData.PaymentStatus || "UNPAID")
        .input("Note", sql.NVarChar(500), orderData.Note)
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
                Note
            )
            OUTPUT INSERTED.OrderID
            VALUES (
                @OrderCode,
                @CustomerID,
                @AddressID,
                @RecipientName,
                @RecipientPhone,
                @ShippingAddress,
                @TotalAmount,
                @OrderSource,
                @PaymentMethod,
                @OrderStatus,
                @PaymentStatus,
                @Note
            )
        `);

    return await getOrderById(result.recordset[0].OrderID);
};

// Kiểm tra chuyển trạng thái đơn hàng
const isValidStatusTransition = (currentStatus, newStatus) => {
    if (currentStatus === newStatus) {
        return true;
    }

    const allowedTransitions = {
        PENDING: ["CONFIRMED", "CANCELLED"],
        CONFIRMED: ["SHIPPING", "CANCELLED"],
        SHIPPING: ["COMPLETED"],
        COMPLETED: [],
        CANCELLED: []
    };

    return (
        allowedTransitions[currentStatus] || []
    ).includes(newStatus);
};
// Cập nhật đơn hàng
const updateOrder = async (id, orderData) => {
    const pool = await connectDB();
    const transaction = new sql.Transaction(pool);

    let transactionStarted = false;

    try {
        await transaction.begin();
        transactionStarted = true;

        // Khóa và lấy thông tin đơn hàng hiện tại
        const orderResult = await new sql.Request(transaction)
            .input("OrderID", sql.Int, id)
            .query(`
                SELECT *
                FROM dbo.Orders WITH (UPDLOCK, HOLDLOCK)
                WHERE OrderID = @OrderID
            `);

        if (orderResult.recordset.length === 0) {
            await transaction.rollback();
            transactionStarted = false;
            return null;
        }

        const currentOrder = orderResult.recordset[0];

        const newStatus = orderData.OrderStatus;

        // Kiểm tra chuyển trạng thái
        if (!isValidStatusTransition(
            currentOrder.OrderStatus,
            newStatus
        )) {
            throw new Error("INVALID_ORDER_STATUS_TRANSITION");
        }

        // Không cho thay đổi khách hàng của đơn hàng
        if (
            Number(orderData.CustomerID) !==
            Number(currentOrder.CustomerID)
        ) {
            throw new Error("ORDER_CUSTOMER_CHANGE_NOT_ALLOWED");
        }

        // Bảo vệ tổng tiền và nguồn đơn hàng
        // đối với đơn đã trừ kho hoặc đã hủy
        if (
            currentOrder.StockDeducted ||
            currentOrder.OrderStatus === "CANCELLED"
        ) {
            if (
                Number(orderData.TotalAmount) !==
                Number(currentOrder.TotalAmount)
            ) {
                throw new Error(
                    "ORDER_TOTAL_CHANGE_NOT_ALLOWED"
                );
            }

            if (
                orderData.OrderSource !==
                currentOrder.OrderSource
            ) {
                throw new Error(
                    "ORDER_SOURCE_CHANGE_NOT_ALLOWED"
                );
            }
        }

        // Kiểm tra quyền sở hữu địa chỉ giao hàng
        if (
            orderData.AddressID !== null &&
            orderData.AddressID !== undefined
        ) {
            const addressResult =
                await new sql.Request(transaction)
                    .input(
                        "AddressID",
                        sql.Int,
                        orderData.AddressID
                    )
                    .input(
                        "CustomerID",
                        sql.Int,
                        currentOrder.CustomerID
                    )
                    .query(`
                        SELECT AddressID
                        FROM dbo.Addresses
                        WHERE AddressID = @AddressID
                          AND CustomerID = @CustomerID
                    `);

            if (addressResult.recordset.length === 0) {
                throw new Error("INVALID_ORDER_ADDRESS");
            }
        }

        let stockDeducted = currentOrder.StockDeducted;

        // Hoàn tồn kho khi chuyển sang CANCELLED
        if (
            newStatus === "CANCELLED" &&
            currentOrder.OrderStatus !== "CANCELLED" &&
            currentOrder.StockDeducted
        ) {
            // Lấy tổng số lượng theo từng sản phẩm
            const itemsResult =
                await new sql.Request(transaction)
                    .input("OrderID", sql.Int, id)
                    .query(`
                        SELECT
                            ProductID,
                            SUM(CAST(Quantity AS BIGINT))
                                AS TotalQuantity
                        FROM dbo.OrderItems
                        WHERE OrderID = @OrderID
                        GROUP BY ProductID
                        ORDER BY ProductID ASC
                    `);

            if (itemsResult.recordset.length === 0) {
                throw new Error("ORDER_ITEMS_NOT_FOUND");
            }

            // Hoàn lại số lượng tồn kho
            for (const item of itemsResult.recordset) {
                const restoreResult =
                    await new sql.Request(transaction)
                        .input(
                            "ProductID",
                            sql.Int,
                            item.ProductID
                        )
                        .input(
                            "Quantity",
                            sql.BigInt,
                            item.TotalQuantity
                        )
                        .query(`
                            UPDATE dbo.Products
                            SET
                                StockQuantity =
                                    StockQuantity + @Quantity,
                                UpdatedAt = SYSDATETIME()
                            WHERE ProductID = @ProductID
                              AND CAST(StockQuantity AS BIGINT)
                                  + @Quantity <= 2147483647
                        `);

                if (restoreResult.rowsAffected[0] !== 1) {
                    throw new Error("STOCK_RESTORE_FAILED");
                }
            }

            stockDeducted = false;
        }

        // Cập nhật thông tin đơn hàng
        await new sql.Request(transaction)
            .input("OrderID", sql.Int, id)
            .input(
                "AddressID",
                sql.Int,
                orderData.AddressID
            )
            .input(
                "RecipientName",
                sql.NVarChar(150),
                orderData.RecipientName
            )
            .input(
                "RecipientPhone",
                sql.NVarChar(20),
                orderData.RecipientPhone
            )
            .input(
                "ShippingAddress",
                sql.NVarChar(700),
                orderData.ShippingAddress
            )
            .input(
                "TotalAmount",
                sql.Decimal(18, 2),
                orderData.TotalAmount
            )
            .input(
                "OrderSource",
                sql.VarChar(20),
                orderData.OrderSource
            )
            .input(
                "PaymentMethod",
                sql.VarChar(30),
                orderData.PaymentMethod
            )
            .input(
                "OrderStatus",
                sql.VarChar(30),
                newStatus
            )
            .input(
                "PaymentStatus",
                sql.VarChar(30),
                orderData.PaymentStatus
            )
            .input(
                "Note",
                sql.NVarChar(500),
                orderData.Note
            )
            .input(
                "StockDeducted",
                sql.Bit,
                stockDeducted
            )
            .query(`
                UPDATE dbo.Orders
                SET
                    AddressID = @AddressID,
                    RecipientName = @RecipientName,
                    RecipientPhone = @RecipientPhone,
                    ShippingAddress = @ShippingAddress,
                    TotalAmount = @TotalAmount,
                    OrderSource = @OrderSource,
                    PaymentMethod = @PaymentMethod,
                    OrderStatus = @OrderStatus,
                    PaymentStatus = @PaymentStatus,
                    Note = @Note,
                    StockDeducted = @StockDeducted
                WHERE OrderID = @OrderID
            `);

        // Lấy kết quả trước khi COMMIT
        const updatedResult =
            await new sql.Request(transaction)
                .input("OrderID", sql.Int, id)
                .query(`
                    SELECT
                        o.*,
                        c.FullName AS CustomerName,
                        c.Email AS CustomerEmail
                    FROM dbo.Orders o
                    INNER JOIN dbo.Customers c
                        ON o.CustomerID = c.CustomerID
                    WHERE o.OrderID = @OrderID
                `);

        await transaction.commit();
        transactionStarted = false;

        return updatedResult.recordset[0];

    } catch (error) {
        if (transactionStarted) {
            try {
                await transaction.rollback();
            } catch (rollbackError) {
                console.error(
                    "updateOrder rollback error:",
                    rollbackError
                );
            }
        }

        throw error;
    }
};

// Xóa đơn hàng
const deleteOrder = async (id) => {
    const pool = await connectDB();
    const transaction = new sql.Transaction(pool);

    let transactionStarted = false;

    try {
        await transaction.begin();
        transactionStarted = true;

        // Kiểm tra và khóa đơn hàng
        const orderResult =
            await new sql.Request(transaction)
                .input("OrderID", sql.Int, id)
                .query(`
                    SELECT
                        OrderID,
                        OrderStatus,
                        StockDeducted
                    FROM dbo.Orders
                        WITH (UPDLOCK, HOLDLOCK)
                    WHERE OrderID = @OrderID
                `);

        if (orderResult.recordset.length === 0) {
            await transaction.rollback();
            transactionStarted = false;
            return false;
        }

        const order = orderResult.recordset[0];

        // Không cho xóa đơn hàng đã trừ tồn kho
        if (order.StockDeducted) {
            throw new Error("ORDER_STOCK_DEDUCTED");
        }

        // Chỉ cho xóa đơn hàng đang chờ xử lý
        if (order.OrderStatus !== "PENDING") {
            throw new Error("ORDER_DELETE_NOT_ALLOWED");
        }

        // Xóa đơn hàng
        const result =
            await new sql.Request(transaction)
                .input("OrderID", sql.Int, id)
                .query(`
                    DELETE FROM dbo.Orders
                    WHERE OrderID = @OrderID
                `);

        await transaction.commit();
        transactionStarted = false;

        return result.rowsAffected[0] > 0;

    } catch (error) {
        if (transactionStarted) {
            try {
                await transaction.rollback();
            } catch (rollbackError) {
                console.error(
                    "deleteOrder rollback error:",
                    rollbackError
                );
            }
        }

        throw error;
    }
};

const attachOrderItems = async (pool, orders) => {
    if (!Array.isArray(orders) || orders.length === 0) {
        return orders;
    }

    const orderIds = orders.map((o) => Number(o.OrderID)).filter(Number.isInteger);
    if (orderIds.length === 0) return orders;

    const itemsRes = await pool.request().query(`
        SELECT
            oi.OrderItemID,
            oi.OrderID,
            oi.ProductID,
            oi.ProductName,
            oi.UnitPrice,
            oi.Quantity,
            ISNULL(oi.Subtotal, oi.UnitPrice * oi.Quantity) AS Subtotal,
            p.ImageURL
        FROM dbo.OrderItems oi
        LEFT JOIN dbo.Products p
            ON oi.ProductID = p.ProductID
        WHERE oi.OrderID IN (${orderIds.join(",")})
        ORDER BY oi.OrderItemID ASC
    `);

    const itemsByOrder = new Map();
    for (const item of itemsRes.recordset) {
        if (!itemsByOrder.has(item.OrderID)) {
            itemsByOrder.set(item.OrderID, []);
        }
        itemsByOrder.get(item.OrderID).push(item);
    }

    return orders.map((o) => ({
        ...o,
        Items: itemsByOrder.get(o.OrderID) || []
    }));
};

const getOrdersByCustomer = async (customerId) => {
    const pool = await connectDB();

    const result = await pool.request()
        .input("CustomerID", sql.Int, customerId)
        .query(`
            SELECT
                OrderID,
                OrderCode,
                CustomerID,
                RecipientName,
                RecipientPhone,
                ShippingAddress,
                TotalAmount,
                OrderSource,
                PaymentMethod,
                OrderStatus,
                PaymentStatus,
                Note,
                OrderDate
            FROM dbo.Orders
            WHERE CustomerID = @CustomerID
            ORDER BY OrderDate DESC, OrderID DESC
        `);

    return await attachOrderItems(pool, result.recordset);
};

const trackOrder = async (orderCode, phone) => {
    const pool = await connectDB();
    const order = await getOrderByCode(orderCode.trim().toUpperCase());

    if (!order) {
        throw new Error("ORDER_NOT_FOUND");
    }

    const cleanInput = String(phone || "").replace(/\D/g, "");
    const cleanOrderPhone = String(order.RecipientPhone || "").replace(/\D/g, "");

    if (
        cleanInput.length < 4 ||
        (!cleanOrderPhone.endsWith(cleanInput) && cleanOrderPhone !== cleanInput)
    ) {
        throw new Error("PHONE_MISMATCH");
    }

    const [enriched] = await attachOrderItems(pool, [order]);
    return enriched;
};

module.exports = {
    getAllOrders,
    getOrderById,
    getOrderByCode,
    getOrdersByCustomer,
    trackOrder,
    createOrder,
    updateOrder,
    deleteOrder
};

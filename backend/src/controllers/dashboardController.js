const { connectDB } = require("../config/database");

// GET: Lấy dữ liệu thống kê Dashboard
const getDashboardStats = async (req, res) => {
    try {
        const pool = await connectDB();

        // Tổng số đơn hàng
        const orderResult = await pool.request().query(`
            SELECT COUNT(*) AS total
            FROM dbo.Orders
        `);

        // Tổng doanh thu từ đơn hàng đã thanh toán
        const revenueResult = await pool.request().query(`
            SELECT ISNULL(SUM(TotalAmount), 0) AS revenue
            FROM dbo.Orders
            WHERE PaymentStatus = 'PAID'
              AND OrderStatus <> 'CANCELLED'
        `);

        // Tổng số khách hàng
        const customerResult = await pool.request().query(`
            SELECT COUNT(*) AS total
            FROM dbo.Customers
        `);

        // Tổng số sản phẩm
        const productResult = await pool.request().query(`
            SELECT COUNT(*) AS total
            FROM dbo.Products
        `);

        // Thống kê đơn hàng theo trạng thái
        const statusResult = await pool.request().query(`
            SELECT
                OrderStatus,
                COUNT(*) AS Total
            FROM dbo.Orders
            GROUP BY OrderStatus
        `);

        // Khởi tạo đầy đủ các trạng thái
        const ordersByStatus = {
            PENDING: 0,
            CONFIRMED: 0,
            SHIPPING: 0,
            COMPLETED: 0,
            CANCELLED: 0
        };

        statusResult.recordset.forEach((item) => {
            if (Object.hasOwn(ordersByStatus, item.OrderStatus)) {
                ordersByStatus[item.OrderStatus] = item.Total;
            }
        });

        // Lấy 5 đơn hàng mới nhất
        const recentOrdersResult = await pool.request().query(`
            SELECT TOP 5
                o.OrderID,
                o.OrderCode,
                o.CustomerID,
                c.FullName AS CustomerName,
                o.RecipientName,
                o.TotalAmount,
                o.OrderStatus,
                o.PaymentStatus,
                o.OrderDate
            FROM dbo.Orders o
            LEFT JOIN dbo.Customers c
                ON o.CustomerID = c.CustomerID
            ORDER BY o.OrderDate DESC, o.OrderID DESC
        `);

        return res.status(200).json({
            success: true,
            message: "Lấy thống kê Dashboard thành công!",
            data: {
                totalOrders: orderResult.recordset[0].total,
                totalRevenue: revenueResult.recordset[0].revenue,
                totalCustomers: customerResult.recordset[0].total,
                totalProducts: productResult.recordset[0].total,
                ordersByStatus,
                recentOrders: recentOrdersResult.recordset
            }
        });

    } catch (error) {
        console.error("Dashboard statistics error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi lấy thống kê Dashboard!"
        });
    }
};

module.exports = {
    getDashboardStats
};
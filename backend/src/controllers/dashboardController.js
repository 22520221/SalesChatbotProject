const pool = require('../config/database');

exports.getDashboardStats = async (req, res) => {
  try {
    const [orderRows] = await pool.query('SELECT COUNT(*) AS total FROM orders');
    const [revenueRows] = await pool.query(
      "SELECT COALESCE(SUM(total_amount), 0) AS revenue FROM orders WHERE status != 'cancelled'"
    );
    const [customerRows] = await pool.query('SELECT COUNT(*) AS total FROM customers');
    const [productRows] = await pool.query('SELECT COUNT(*) AS total FROM products');
    const [recentOrders] = await pool.query(
      'SELECT * FROM orders ORDER BY created_at DESC LIMIT 5'
    );

    res.status(200).json({
      success: true,
      data: {
        totalOrders: orderRows[0].total,
        totalRevenue: revenueRows[0].revenue,
        totalCustomers: customerRows[0].total,
        totalProducts: productRows[0].total,
        recentOrders,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Lỗi lấy thống kê', error: error.message });
  }
};

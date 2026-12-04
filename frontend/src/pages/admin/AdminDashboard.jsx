import React, { useEffect, useState } from "react";
import adminApi from "../../services/adminApi";

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        totalOrders: 0,
        totalRevenue: 0,
        totalCustomers: 0,
        totalProducts: 0,
        recentOrders: [],
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchStats = async () => {
            try {
                setLoading(true);
                setError("");

                const res = await adminApi.get("/dashboard/stats");

                if (res.data.success) {
                    setStats(res.data.data);
                } else {
                    setError("Không thể tải dữ liệu thống kê!");
                }
            } catch (err) {
                console.error("Lỗi tải thống kê:", err);

                setError(
                    err.response?.data?.message ||
                    "Không thể kết nối đến máy chủ!"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) {
        return <p>Đang tải dữ liệu thống kê...</p>;
    }

    if (error) {
        return <p style={{ color: "#dc2626" }}>{error}</p>;
    }

    return (
        <div>
            <div className="admin-header">
                <h2>Dashboard Thống Kê</h2>
            </div>

            <div className="stats-grid">

                <div className="stat-box">
                    <h4>Tổng doanh thu</h4>
                    <p>
                        {Number(stats.totalRevenue).toLocaleString("vi-VN")} đ
                    </p>
                </div>

                <div
                    className="stat-box"
                    style={{ borderLeftColor: "#10b981" }}
                >
                    <h4>Tổng đơn hàng</h4>
                    <p>{stats.totalOrders}</p>
                </div>

                <div
                    className="stat-box"
                    style={{ borderLeftColor: "#f59e0b" }}
                >
                    <h4>Khách hàng</h4>
                    <p>{stats.totalCustomers}</p>
                </div>

                <div
                    className="stat-box"
                    style={{ borderLeftColor: "#8b5cf6" }}
                >
                    <h4>Sản phẩm</h4>
                    <p>{stats.totalProducts}</p>
                </div>

            </div>

            <div className="admin-card">
                <h3>Đơn hàng mới nhất</h3>

                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Mã ĐH</th>
                            <th>Khách hàng (ID)</th>
                            <th>Tổng tiền</th>
                            <th>Trạng thái</th>
                            <th>Thanh toán</th>
                            <th>Ngày tạo</th>
                        </tr>
                    </thead>

                    <tbody>
                        {stats.recentOrders.length === 0 ? (
                            <tr>
                                <td colSpan="6">
                                    Chưa có đơn hàng nào.
                                </td>
                            </tr>
                        ) : (
                            stats.recentOrders.map((o) => (
                                <tr key={o.OrderID}>

                                    <td>{o.OrderCode}</td>

                                    <td>{o.CustomerID}</td>

                                    <td>
                                        {Number(o.TotalAmount)
                                            .toLocaleString("vi-VN")} đ
                                    </td>

                                    <td>
                                        <span className="badge">
                                            {o.OrderStatus}
                                        </span>
                                    </td>

                                    <td>
                                        <span className="badge">
                                            {o.PaymentStatus}
                                        </span>
                                    </td>

                                    <td>
                                        {new Date(o.OrderDate)
                                            .toLocaleString("vi-VN")}
                                    </td>

                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
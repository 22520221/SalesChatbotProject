import React, { useEffect, useState } from "react";
import {
    Wallet,
    ShoppingCart,
    Users,
    Package,
    RefreshCw
} from "lucide-react";

import { Link } from "react-router-dom";
import adminApi from "../../services/adminApi";

const orderStatuses = {
    PENDING: "Chờ xác nhận",
    CONFIRMED: "Đã xác nhận",
    SHIPPING: "Đang giao hàng",
    COMPLETED: "Hoàn thành",
    CANCELLED: "Đã hủy"
};

const paymentStatuses = {
    UNPAID: "Chưa thanh toán",
    PAID: "Đã thanh toán",
    FAILED: "Thanh toán thất bại",
    REFUNDED: "Đã hoàn tiền"
};

const statusColors = {
    PENDING: "#d97706",
    CONFIRMED: "#2563eb",
    SHIPPING: "#7c3aed",
    COMPLETED: "#16a34a",
    CANCELLED: "#dc2626"
};

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        totalOrders: 0,
        totalRevenue: 0,
        totalCustomers: 0,
        totalProducts: 0,
        ordersByStatus: {},
        recentOrders: []
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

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
            setError(
                err.response?.data?.message ||
                "Không thể kết nối đến máy chủ!"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    const formatMoney = (amount) => {
        return Number(amount || 0)
            .toLocaleString("vi-VN") + " đ";
    };

    const formatDate = (date) => {
        return date
            ? new Date(date).toLocaleString("vi-VN")
            : "—";
    };

    const statCards = [
        {
            title: "Tổng doanh thu",
            value: formatMoney(stats.totalRevenue),
            icon: Wallet,
            color: "#2563eb"
        },
        {
            title: "Tổng đơn hàng",
            value: stats.totalOrders,
            icon: ShoppingCart,
            color: "#10b981"
        },
        {
            title: "Khách hàng",
            value: stats.totalCustomers,
            icon: Users,
            color: "#f59e0b"
        },
        {
            title: "Sản phẩm",
            value: stats.totalProducts,
            icon: Package,
            color: "#8b5cf6"
        }
    ];

    return (
        <div>
            <div className="admin-header">
                <h2>Tổng quan hệ thống</h2>

                <button
                    className="btn btn-secondary"
                    onClick={fetchStats}
                    disabled={loading}
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px"
                    }}
                >
                    <RefreshCw size={16} />
                    Làm mới
                </button>
            </div>

            {loading ? (
                <div className="admin-card">
                    Đang tải dữ liệu thống kê...
                </div>
            ) : error ? (
                <div
                    className="admin-card"
                    style={{ color: "#dc2626" }}
                >
                    {error}
                </div>
            ) : (
                <>
                    {/* Các thẻ thống kê */}
                    <div
                        className="stats-grid"
                        style={{ marginBottom: "24px" }}
                    >
                        {statCards.map((item) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.title}
                                    className="stat-box"
                                    style={{
                                        borderLeftColor: item.color
                                    }}
                                >
                                    <div
                                        style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center"
                                        }}
                                    >
                                        <h4>{item.title}</h4>

                                        <Icon
                                            size={24}
                                            color={item.color}
                                        />
                                    </div>

                                    <p>{item.value}</p>
                                </div>
                            );
                        })}
                    </div>

                    {/* Thống kê trạng thái đơn hàng */}
                    <div className="admin-card">
                        <h3>Đơn hàng theo trạng thái</h3>

                        {Object.entries(orderStatuses).map(
                            ([status, label]) => {
                                const count =
                                    stats.ordersByStatus?.[status] || 0;

                                const percent = stats.totalOrders > 0
                                    ? (count / stats.totalOrders) * 100
                                    : 0;

                                return (
                                    <div
                                        key={status}
                                        style={{ margin: "18px 0" }}
                                    >
                                        <div
                                            style={{
                                                display: "flex",
                                                justifyContent: "space-between",
                                                marginBottom: "6px"
                                            }}
                                        >
                                            <span>{label}</span>

                                            <strong>
                                                {count} đơn
                                                ({percent.toFixed(1)}%)
                                            </strong>
                                        </div>

                                        <div
                                            style={{
                                                height: "12px",
                                                background: "#e2e8f0",
                                                borderRadius: "6px",
                                                overflow: "hidden"
                                            }}
                                        >
                                            <div
                                                style={{
                                                    width: `${percent}%`,
                                                    height: "100%",
                                                    background: statusColors[status],
                                                    borderRadius: "6px"
                                                }}
                                            />
                                        </div>
                                    </div>
                                );
                            }
                        )}
                    </div>

                    {/* Đơn hàng gần đây */}
                    <div className="admin-card">
                        <div className="admin-header">
                            <h3>Đơn hàng gần đây</h3>

                            <Link
                                to="/admin/orders"
                                className="btn btn-primary"
                                style={{ textDecoration: "none" }}
                            >
                                Xem tất cả
                            </Link>
                        </div>

                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Mã đơn hàng</th>
                                    <th>Khách hàng</th>
                                    <th>Tổng tiền</th>
                                    <th>Trạng thái</th>
                                    <th>Thanh toán</th>
                                    <th>Ngày đặt</th>
                                </tr>
                            </thead>

                            <tbody>
                                {stats.recentOrders.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            style={{ textAlign: "center" }}
                                        >
                                            Chưa có đơn hàng nào.
                                        </td>
                                    </tr>
                                ) : (
                                    stats.recentOrders.map((o) => (
                                        <tr key={o.OrderID}>
                                            <td>
                                                <strong>{o.OrderCode}</strong>
                                            </td>

                                            <td>
                                                {o.CustomerName ||
                                                    o.RecipientName}
                                            </td>

                                            <td>
                                                {formatMoney(o.TotalAmount)}
                                            </td>

                                            <td>
                                                <span
                                                    style={{
                                                        color: statusColors[o.OrderStatus],
                                                        fontWeight: 600
                                                    }}
                                                >
                                                    {orderStatuses[o.OrderStatus] ||
                                                        o.OrderStatus}
                                                </span>
                                            </td>

                                            <td>
                                                {paymentStatuses[o.PaymentStatus] ||
                                                    o.PaymentStatus}
                                            </td>

                                            <td>
                                                {formatDate(o.OrderDate)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    );
}
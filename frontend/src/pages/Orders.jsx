import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    CheckCircle2,
    Clock,
    Package,
    Search,
    ShoppingBag,
    Truck,
    XCircle
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { getMyOrders, trackOrder } from "../services/orderService";
import "./Orders.css";

const STATUS_STEPS = [
    { key: "PENDING", label: "Chờ xác nhận" },
    { key: "CONFIRMED", label: "Đã xác nhận" },
    { key: "SHIPPING", label: "Đang giao hàng" },
    { key: "COMPLETED", label: "Hoàn thành" }
];

const STATUS_LABELS = {
    PENDING: "Chờ xác nhận",
    CONFIRMED: "Đã xác nhận",
    SHIPPING: "Đang giao hàng",
    COMPLETED: "Hoàn thành",
    CANCELLED: "Đã hủy"
};

const PAYMENT_LABELS = {
    UNPAID: "Chưa thanh toán",
    PAID: "Đã thanh toán",
    REFUNDED: "Đã hoàn tiền"
};

const formatPrice = (price) =>
    new Intl.NumberFormat("vi-VN").format(Number(price || 0)) + " đ";

const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleString("vi-VN");
};

function OrderCard({ order }) {
    const isCancelled = order.OrderStatus === "CANCELLED";
    const currentStepIndex = STATUS_STEPS.findIndex(
        (s) => s.key === order.OrderStatus
    );

    return (
        <article className="order-track-card">
            <div className="order-track-header">
                <div>
                    <span className="order-code-label">Mã đơn hàng</span>
                    <h3>{order.OrderCode}</h3>
                    <span className="order-date">
                        Đặt lúc: {formatDate(order.OrderDate)}
                    </span>
                </div>
                <div className="order-badges">
                    <span
                        className={`order-status-badge status-${String(
                            order.OrderStatus || ""
                        ).toLowerCase()}`}
                    >
                        {STATUS_LABELS[order.OrderStatus] || order.OrderStatus}
                    </span>
                    <span
                        className={`payment-status-badge pay-${String(
                            order.PaymentStatus || ""
                        ).toLowerCase()}`}
                    >
                        {PAYMENT_LABELS[order.PaymentStatus] || order.PaymentStatus}
                    </span>
                </div>
            </div>

            {isCancelled ? (
                <div className="order-cancelled-banner">
                    <XCircle size={18} />
                    <span>Đơn hàng này đã bị hủy.</span>
                </div>
            ) : (
                <div className="order-timeline">
                    {STATUS_STEPS.map((step, index) => {
                        const reached = currentStepIndex >= index;
                        return (
                            <div
                                key={step.key}
                                className={`timeline-step ${reached ? "active" : ""}`}
                            >
                                <div className="timeline-dot">
                                    {reached ? (
                                        <CheckCircle2 size={18} />
                                    ) : (
                                        <Clock size={18} />
                                    )}
                                </div>
                                <span>{step.label}</span>
                            </div>
                        );
                    })}
                </div>
            )}

            <div className="order-shipping-info">
                <p>
                    <strong>Người nhận:</strong> {order.RecipientName} ({order.RecipientPhone})
                </p>
                <p>
                    <strong>Địa chỉ giao:</strong> {order.ShippingAddress}
                </p>
                {order.Note && (
                    <p>
                        <strong>Ghi chú:</strong> {order.Note}
                    </p>
                )}
            </div>

            {Array.isArray(order.Items) && order.Items.length > 0 && (
                <div className="order-items-list">
                    {order.Items.map((item) => (
                        <div className="order-item-row" key={item.OrderItemID}>
                            <div className="order-item-thumb">
                                {item.ImageURL ? (
                                    <img src={item.ImageURL} alt={item.ProductName} />
                                ) : (
                                    <ShoppingBag size={20} />
                                )}
                            </div>
                            <div className="order-item-meta">
                                <strong>{item.ProductName}</strong>
                                <span>
                                    {formatPrice(item.UnitPrice)} × {item.Quantity}
                                </span>
                            </div>
                            <div className="order-item-subtotal">
                                {formatPrice(item.Subtotal)}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className="order-track-footer">
                <div className="order-total-amount">
                    Tổng cộng: <strong>{formatPrice(order.TotalAmount)}</strong>
                </div>

                {order.PaymentMethod === "SANDBOX" &&
                    order.PaymentStatus === "UNPAID" &&
                    order.OrderStatus === "PENDING" && (
                        <Link
                            to={`/payment/${order.OrderID}`}
                            className="order-pay-now-btn"
                        >
                            Thanh toán ngay
                        </Link>
                    )}
            </div>
        </article>
    );
}

function Orders() {
    const { isAuthenticated, token } = useAuth();

    const [orderCode, setOrderCode] = useState("");
    const [phone, setPhone] = useState("");
    const [trackedOrder, setTrackedOrder] = useState(null);
    const [trackLoading, setTrackLoading] = useState(false);
    const [trackError, setTrackError] = useState("");

    const [myOrders, setMyOrders] = useState([]);
    const [myLoading, setMyLoading] = useState(false);
    const [myError, setMyError] = useState("");

    useEffect(() => {
        if (!isAuthenticated || !token) {
            setMyOrders([]);
            return;
        }

        setMyLoading(true);
        setMyError("");
        getMyOrders(token)
            .then((data) => setMyOrders(data))
            .catch((err) => {
                setMyError(
                    err.response?.data?.message ||
                        err.message ||
                        "Không thể tải lịch sử đơn hàng!"
                );
            })
            .finally(() => setMyLoading(false));
    }, [isAuthenticated, token]);

    const handleTrackSubmit = async (e) => {
        e.preventDefault();
        if (!orderCode.trim() || !phone.trim()) {
            setTrackError("Vui lòng nhập đầy đủ mã đơn hàng và số điện thoại.");
            return;
        }

        setTrackLoading(true);
        setTrackError("");
        setTrackedOrder(null);

        try {
            const data = await trackOrder({
                orderCode: orderCode.trim(),
                phone: phone.trim()
            });
            setTrackedOrder(data);
        } catch (err) {
            setTrackError(
                err.response?.data?.message ||
                    err.message ||
                    "Không tìm thấy đơn hàng phù hợp!"
            );
        } finally {
            setTrackLoading(false);
        }
    };

    return (
        <main className="orders-page">
            <div className="orders-heading">
                <h1>
                    <Truck size={28} /> Theo dõi đơn hàng
                </h1>
                <p>Kiểm tra tiến trình xử lý và giao hàng của đơn hàng Calm &amp; Focus</p>
            </div>

            <section className="track-form-card">
                <h2>Tra cứu nhanh theo mã đơn</h2>
                <form className="track-form" onSubmit={handleTrackSubmit}>
                    <input
                        type="text"
                        placeholder="Mã đơn hàng (VD: ORD-ABC123...)"
                        value={orderCode}
                        onChange={(e) => setOrderCode(e.target.value)}
                    />
                    <input
                        type="text"
                        placeholder="Số điện thoại hoặc 4 số cuối"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                    />
                    <button type="submit" disabled={trackLoading}>
                        <Search size={18} />
                        {trackLoading ? "Đang tìm..." : "Tra cứu"}
                    </button>
                </form>

                {trackError && (
                    <div className="orders-error" role="alert">
                        {trackError}
                    </div>
                )}

                {trackedOrder && (
                    <div className="tracked-result">
                        <OrderCard order={trackedOrder} />
                    </div>
                )}
            </section>

            <section className="my-orders-section">
                <h2>
                    <Package size={22} /> Đơn hàng của tôi
                </h2>

                {!isAuthenticated ? (
                    <div className="orders-empty-box">
                        <p>Đăng nhập để xem toàn bộ lịch sử đơn hàng của tài khoản.</p>
                        <Link to="/login" className="orders-login-btn">
                            Đăng nhập ngay
                        </Link>
                    </div>
                ) : myLoading ? (
                    <div className="orders-empty-box">Đang tải danh sách đơn hàng...</div>
                ) : myError ? (
                    <div className="orders-error">{myError}</div>
                ) : myOrders.length === 0 ? (
                    <div className="orders-empty-box">
                        <p>Bạn chưa có đơn hàng nào.</p>
                        <Link to="/products" className="orders-login-btn">
                            Khám phá sản phẩm
                        </Link>
                    </div>
                ) : (
                    <div className="my-orders-list">
                        {myOrders.map((order) => (
                            <OrderCard key={order.OrderID} order={order} />
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}

export default Orders;

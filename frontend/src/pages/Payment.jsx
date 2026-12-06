import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";

import {
    QrCode,
    CheckCircle,
    AlertCircle,
    Clock
} from "lucide-react";

import { useAuth } from "../contexts/AuthContext";

import {
    getCheckoutById,
    simulatePayment
} from "../services/checkoutService";

import "./Payment.css";

function Payment() {
    const { id } = useParams();
    const { token } = useAuth();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [paying, setPaying] = useState(false);
    const [error, setError] = useState("");

    const payingRef = useRef(false);

    const formatPrice = (price) => {
        return new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND"
        }).format(price);
    };

    // Lấy thông tin đơn hàng và thanh toán
    useEffect(() => {
        let active = true;

        const fetchPayment = async () => {
            try {
                setLoading(true);
                setError("");
                setOrder(null);

                const response = await getCheckoutById(
                    token,
                    id
                );

                if (!active) return;

                if (!response.success || !response.data) {
                    throw new Error(
                        response.message ||
                        "Không tìm thấy đơn hàng!"
                    );
                }

                setOrder(response.data);

            } catch (error) {
                if (active) {
                    setError(
                        error.response?.data?.message ||
                        error.message ||
                        "Không thể lấy thông tin thanh toán!"
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchPayment();

        return () => {
            active = false;
        };
    }, [token, id]);

    // Xác định trạng thái thanh toán
    const isPaid =
        order?.PaymentStatus === "PAID" &&
        order?.TransactionStatus === "SUCCESS";

    const canPay =
        order?.PaymentMethod === "SANDBOX" &&
        order?.OrderStatus === "PENDING" &&
        order?.PaymentStatus === "UNPAID" &&
        order?.TransactionStatus === "PENDING";

    // Mô phỏng thanh toán thành công
    const handlePayment = async () => {
        if (payingRef.current || !canPay) return;

        try {
            payingRef.current = true;
            setPaying(true);
            setError("");

            const response = await simulatePayment(
                token,
                id
            );

            if (!response.success || !response.data) {
                throw new Error(
                    response.message ||
                    "Thanh toán thất bại!"
                );
            }

            // Cập nhật thông tin thanh toán
            setOrder((currentOrder) => ({
                ...currentOrder,
                ...response.data
            }));

        } catch (error) {
            setError(
                error.response?.data?.message ||
                error.message ||
                "Thanh toán thất bại!"
            );
        } finally {
            payingRef.current = false;
            setPaying(false);
        }
    };

    // Đang tải
    if (loading) {
        return (
            <main className="payment-page">
                <div className="payment-loading">
                    Đang tải thông tin thanh toán...
                </div>
            </main>
        );
    }

    // Không tìm thấy đơn hàng
    if (!order) {
        return (
            <main className="payment-page">
                <div className="payment-empty">
                    <AlertCircle size={55} />

                    <h2>Không thể hiển thị đơn hàng</h2>

                    <p>
                        {error || "Không tìm thấy đơn hàng!"}
                    </p>

                    <Link to="/" className="payment-home">
                        Về trang chủ
                    </Link>
                </div>
            </main>
        );
    }

    // Nội dung mã QR Sandbox
    const qrValue = JSON.stringify({
        mode: "SANDBOX",
        orderCode: order.OrderCode,
        paymentCode: order.PaymentCode,
        amount: Number(order.PaymentAmount),
        currency: "VND"
    });

    return (
        <main className="payment-page">
            <h1>Thanh toán đơn hàng</h1>

            <p className="payment-description">
                Thanh toán trực tuyến mô phỏng Sandbox
            </p>

            {error && (
                <div className="payment-error" role="alert">
                    {error}
                </div>
            )}

            <div className="payment-container">

                {/* Khu vực thanh toán */}
                <section className="payment-card">

                    {isPaid ? (
                        <div className="payment-success">
                            <CheckCircle size={80} />

                            <h2>Thanh toán thành công!</h2>

                            <p>
                                Đơn hàng của bạn đã được xác nhận.
                            </p>

                            <div className="payment-success-amount">
                                {formatPrice(order.TotalAmount)}
                            </div>

                            <p>
                                Cảm ơn bạn đã mua sắm tại
                                SalesChatbot!
                            </p>

                            <Link
                                to="/products"
                                className="payment-home"
                            >
                                Tiếp tục mua sắm
                            </Link>
                        </div>
                    ) : canPay ? (
                        <>
                            <div className="payment-card-title">
                                <QrCode size={25} />

                                <h2>Thanh toán QR Sandbox</h2>
                            </div>

                            <div className="payment-sandbox-warning">
                                Đây là thanh toán mô phỏng.
                                Không chuyển tiền thật.
                            </div>

                            <div className="payment-qr">
                                <QRCodeSVG
                                    value={qrValue}
                                    size={240}
                                    level="M"
                                    marginSize={4}
                                    bgColor="#ffffff"
                                    fgColor="#000000"
                                />
                            </div>

                            <div className="payment-amount">
                                <span>Số tiền thanh toán</span>

                                <strong>
                                    {formatPrice(order.PaymentAmount)}
                                </strong>
                            </div>

                            <p className="payment-qr-description">
                                Quét mã QR để xem thông tin đơn hàng.
                                Nhấn nút bên dưới để mô phỏng
                                thanh toán thành công.
                            </p>

                            <button
                                type="button"
                                className="payment-confirm"
                                onClick={handlePayment}
                                disabled={paying}
                            >
                                {paying
                                    ? "Đang xử lý thanh toán..."
                                    : "Mô phỏng thanh toán thành công"}
                            </button>
                        </>
                    ) : (
                        <div className="payment-empty">
                            <AlertCircle size={60} />

                            <h2>
                                Đơn hàng không thể thanh toán
                            </h2>

                            <p>
                                Trạng thái hiện tại không cho phép
                                thực hiện thanh toán.
                            </p>

                            <Link
                                to="/"
                                className="payment-home"
                            >
                                Về trang chủ
                            </Link>
                        </div>
                    )}
                </section>

                {/* Thông tin đơn hàng */}
                <aside className="payment-details">
                    <h2>Thông tin đơn hàng</h2>

                    <div className="payment-detail-row">
                        <span>Mã đơn hàng</span>
                        <strong>{order.OrderCode}</strong>
                    </div>

                    <div className="payment-detail-row">
                        <span>Mã thanh toán</span>
                        <strong>{order.PaymentCode}</strong>
                    </div>

                    <div className="payment-detail-row">
                        <span>Người nhận</span>
                        <strong>{order.RecipientName}</strong>
                    </div>

                    <div className="payment-detail-row">
                        <span>Số điện thoại</span>
                        <strong>{order.RecipientPhone}</strong>
                    </div>

                    <div className="payment-detail-row">
                        <span>Địa chỉ giao hàng</span>
                        <strong>{order.ShippingAddress}</strong>
                    </div>

                    <div className="payment-detail-row">
                        <span>Phương thức</span>
                        <strong>QR Sandbox</strong>
                    </div>

                    <div className="payment-detail-row">
                        <span>Trạng thái thanh toán</span>

                        <span
                            className={
                                isPaid
                                    ? "payment-status paid"
                                    : canPay
                                        ? "payment-status pending"
                                        : "payment-status unavailable"
                            }
                        >
                            {isPaid ? (
                                <>
                                    <CheckCircle size={15} />
                                    Đã thanh toán
                                </>
                            ) : canPay ? (
                                <>
                                    <Clock size={15} />
                                    Chờ thanh toán
                                </>
                            ) : (
                                "Không thể thanh toán"
                            )}
                        </span>
                    </div>

                    {order.TransactionReference && (
                        <div className="payment-detail-row">
                            <span>Mã giao dịch</span>

                            <strong>
                                {order.TransactionReference}
                            </strong>
                        </div>
                    )}

                    {order.PaidAt && (
                        <div className="payment-detail-row">
                            <span>Thời gian thanh toán</span>

                            <strong>
                                {new Date(
                                    order.PaidAt
                                ).toLocaleString("vi-VN")}
                            </strong>
                        </div>
                    )}

                    <div className="payment-total">
                        <span>Tổng tiền</span>

                        <strong>
                            {formatPrice(order.TotalAmount)}
                        </strong>
                    </div>
                </aside>
            </div>
        </main>
    );
}

export default Payment;
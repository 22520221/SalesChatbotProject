import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MapPin, ShoppingBag, QrCode } from "lucide-react";

import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";

import { getMyAddresses } from "../services/customerAddressService";
import { createCheckout } from "../services/checkoutService";

import "./Checkout.css";

function Checkout() {
    const navigate = useNavigate();

    const { token } = useAuth();

    const {
        cartItems,
        cartTotal,
        cartCount,
        clearCart
    } = useCart();

    const [addresses, setAddresses] = useState([]);
    const [selectedAddressId, setSelectedAddressId] = useState("");
    const [note, setNote] = useState("");

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const submittingRef = useRef(false);

    const formatPrice = (price) => {
        return new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND"
        }).format(price);
    };

    // Lấy danh sách địa chỉ giao hàng
    useEffect(() => {
        let active = true;

        const fetchAddresses = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getMyAddresses(token);

                if (!active) return;

                if (!response.success) {
                    throw new Error(response.message);
                }

                const addressList = response.data || [];

                setAddresses(addressList);

                // Ưu tiên địa chỉ mặc định
                const defaultAddress = addressList.find(
                    (address) => address.IsDefault
                );

                const initialAddress =
                    defaultAddress || addressList[0];

                setSelectedAddressId(
                    initialAddress
                        ? String(initialAddress.AddressID)
                        : ""
                );

            } catch (error) {
                if (active) {
                    setError(
                        error.response?.data?.message ||
                        "Không thể lấy danh sách địa chỉ!"
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchAddresses();

        return () => {
            active = false;
        };
    }, [token]);

    // Tạo đơn hàng
    const handleCheckout = async (event) => {
        event.preventDefault();

        if (submittingRef.current) return;

        if (!selectedAddressId) {
            setError("Vui lòng chọn địa chỉ giao hàng!");
            return;
        }

        if (cartItems.length === 0) {
            setError("Giỏ hàng đang trống!");
            return;
        }

        try {
            submittingRef.current = true;
            setSubmitting(true);
            setError("");

            const orderData = {
                AddressID: Number(selectedAddressId),

                Items: cartItems.map((item) => ({
                    ProductID: item.ProductID,
                    Quantity: item.Quantity
                })),

                Note: note.trim()
            };

            const response = await createCheckout(
                token,
                orderData
            );

            if (!response.success || !response.data?.OrderID) {
                throw new Error(
                    response.message || "Không thể tạo đơn hàng!"
                );
            }

            const orderId = response.data.OrderID;

            // Chỉ xóa giỏ hàng khi tạo đơn thành công
            clearCart();

            // Chuyển sang trang thanh toán
            navigate(`/payment/${orderId}`, {
                replace: true
            });

        } catch (error) {
            setError(
                error.response?.data?.message ||
                error.message ||
                "Đặt hàng thất bại!"
            );
        } finally {
            submittingRef.current = false;
            setSubmitting(false);
        }
    };

    if (cartItems.length === 0) {
        return (
            <main className="checkout-page">
                <div className="checkout-empty">
                    <ShoppingBag size={60} />

                    <h2>Giỏ hàng đang trống</h2>

                    <p>
                        Vui lòng thêm sản phẩm trước khi đặt hàng.
                    </p>

                    <Link to="/products">
                        Tiếp tục mua sắm
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="checkout-page">
            <h1>Đặt hàng</h1>

            <p className="checkout-description">
                Kiểm tra thông tin trước khi xác nhận đơn hàng.
            </p>

            {error && (
                <div className="checkout-error" role="alert">
                    {error}
                </div>
            )}

            <form
                className="checkout-container"
                onSubmit={handleCheckout}
            >
                <div className="checkout-main">

                    {/* Địa chỉ giao hàng */}
                    <section className="checkout-section">
                        <h2>
                            <MapPin size={22} />
                            Địa chỉ giao hàng
                        </h2>

                        {loading ? (
                            <p>Đang tải địa chỉ...</p>
                        ) : addresses.length === 0 ? (
                            <div className="checkout-no-address">
                                <p>
                                    Chưa có địa chỉ giao hàng.
                                </p>

                                <Link to="/profile/addresses">
                                    Thêm địa chỉ mới
                                </Link>
                            </div>
                        ) : (
                            <div className="checkout-addresses">
                                {addresses.map((address) => (
                                    <label
                                        key={address.AddressID}
                                        className={
                                            "checkout-address " +
                                            (
                                                selectedAddressId ===
                                                String(address.AddressID)
                                                    ? "selected"
                                                    : ""
                                            )
                                        }
                                    >
                                        <input
                                            type="radio"
                                            name="shippingAddress"
                                            value={address.AddressID}
                                            checked={
                                                selectedAddressId ===
                                                String(address.AddressID)
                                            }
                                            onChange={(event) =>
                                                setSelectedAddressId(
                                                    event.target.value
                                                )
                                            }
                                            disabled={submitting}
                                        />

                                        <div>
                                            <strong>
                                                {address.RecipientName}
                                            </strong>

                                            {address.IsDefault && (
                                                <span className="checkout-default">
                                                    Mặc định
                                                </span>
                                            )}

                                            <p>{address.Phone}</p>

                                            <p>
                                                {[
                                                    address.AddressDetail,
                                                    address.Ward,
                                                    address.District,
                                                    address.Province
                                                ]
                                                    .filter(Boolean)
                                                    .join(", ")}
                                            </p>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        )}

                        <Link
                            to="/profile/addresses"
                            className="checkout-address-link"
                        >
                            Quản lý địa chỉ
                        </Link>
                    </section>

                    {/* Danh sách sản phẩm */}
                    <section className="checkout-section">
                        <h2>
                            <ShoppingBag size={22} />
                            Sản phẩm đặt mua
                        </h2>

                        {cartItems.map((item) => (
                            <div
                                className="checkout-product"
                                key={item.ProductID}
                            >
                                <div className="checkout-product-image">
                                    {item.ImageURL ? (
                                        <img
                                            src={item.ImageURL}
                                            alt={item.ProductName}
                                        />
                                    ) : (
                                        <ShoppingBag size={28} />
                                    )}
                                </div>

                                <div className="checkout-product-info">
                                    <strong>
                                        {item.ProductName}
                                    </strong>

                                    <p>
                                        Số lượng: {item.Quantity}
                                    </p>

                                    <p>
                                        {formatPrice(item.Price)}
                                    </p>
                                </div>

                                <strong>
                                    {formatPrice(
                                        item.Price * item.Quantity
                                    )}
                                </strong>
                            </div>
                        ))}
                    </section>

                    {/* Phương thức thanh toán */}
                    <section className="checkout-section">
                        <h2>
                            <QrCode size={22} />
                            Phương thức thanh toán
                        </h2>

                        <div className="checkout-payment-method">
                            <QrCode size={35} />

                            <div>
                                <strong>
                                    Thanh toán QR Sandbox
                                </strong>

                                <p>
                                    Thanh toán mô phỏng, không sử dụng
                                    tiền thật.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Ghi chú */}
                    <section className="checkout-section">
                        <h2>Ghi chú đơn hàng</h2>

                        <textarea
                            value={note}
                            onChange={(event) =>
                                setNote(event.target.value)
                            }
                            placeholder="Nhập ghi chú nếu có..."
                            maxLength={500}
                            rows={4}
                            disabled={submitting}
                        />
                    </section>
                </div>

                {/* Tổng đơn hàng */}
                <aside className="checkout-summary">
                    <h2>Tổng đơn hàng</h2>

                    <div className="checkout-summary-row">
                        <span>Số lượng sản phẩm</span>
                        <span>{cartCount}</span>
                    </div>

                    <div className="checkout-summary-row">
                        <span>Tạm tính</span>
                        <span>{formatPrice(cartTotal)}</span>
                    </div>

                    <div className="checkout-summary-row">
                        <span>Phí vận chuyển</span>
                        <span>Miễn phí</span>
                    </div>

                    <div className="checkout-total">
                        <span>Tổng tiền dự kiến</span>

                        <strong>
                            {formatPrice(cartTotal)}
                        </strong>
                    </div>

                    <button
                        type="submit"
                        className="checkout-submit"
                        disabled={
                            loading ||
                            submitting ||
                            !selectedAddressId
                        }
                    >
                        {submitting
                            ? "Đang tạo đơn hàng..."
                            : "Đặt hàng"}
                    </button>

                    <Link
                        to="/cart"
                        className="checkout-back"
                    >
                        Quay lại giỏ hàng
                    </Link>
                </aside>
            </form>
        </main>
    );
}

export default Checkout;
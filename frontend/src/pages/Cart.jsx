
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ShoppingCart, Trash2, Minus, Plus } from "lucide-react";

import { useCart } from "../contexts/CartContext";
import { getProductById } from "../services/productService";

import "./Cart.css";

function Cart() {
    const {
        cartItems,
        cartCount,
        cartTotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart
    } = useCart();

    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const processedQueryRef = useRef("");
    const [importingFromLink, setImportingFromLink] = useState(false);

    useEffect(() => {
        const itemsParam = searchParams.get("items");
        const psidParam = searchParams.get("psid");
        const querySignature = `${itemsParam || ""}|${psidParam || ""}`;

        if (!itemsParam || processedQueryRef.current === querySignature) {
            return;
        }
        processedQueryRef.current = querySignature;

        if (psidParam) {
            localStorage.setItem("saleschatbot_messenger_psid", psidParam);
        }

        const pairs = itemsParam
            .split(",")
            .map((entry) => {
                const [idStr, qtyStr] = entry.split(":");
                return {
                    productId: Number(idStr),
                    quantity: Math.max(1, Math.floor(Number(qtyStr) || 1))
                };
            })
            .filter((item) => Number.isInteger(item.productId) && item.productId > 0);

        if (pairs.length === 0) {
            navigate("/cart", { replace: true });
            return;
        }

        setImportingFromLink(true);
        Promise.all(
            pairs.map(async ({ productId, quantity }) => {
                try {
                    const product = await getProductById(productId);
                    if (product && product.IsActive && product.StockQuantity > 0) {
                        addToCart(product, quantity);
                    }
                } catch (err) {
                    console.error(`Không thể thêm sản phẩm ${productId} từ link:`, err);
                }
            })
        ).finally(() => {
            setImportingFromLink(false);
            navigate("/cart", { replace: true });
        });
    }, [searchParams, addToCart, navigate]);

    const formatPrice = (price) => {
        return new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND"
        }).format(price);
    };

    if (importingFromLink) {
        return (
            <main className="cart-page">
                <div className="empty-cart">
                    <ShoppingCart size={65} />
                    <h2>Đang thêm sản phẩm vào giỏ hàng...</h2>
                    <p>Vui lòng chờ trong giây lát.</p>
                </div>
            </main>
        );
    }

    if (cartItems.length === 0) {
        return (
            <main className="cart-page">
                <div className="empty-cart">
                    <ShoppingCart size={65} />

                    <h2>Giỏ hàng đang trống</h2>

                    <p>
                        Bạn chưa có sản phẩm nào trong giỏ hàng.
                    </p>

                    <Link to="/products" className="continue-shopping">
                        Tiếp tục mua sắm
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="cart-page">
            <h1>Giỏ hàng của bạn</h1>

            <p className="cart-count">
                Có {cartCount} sản phẩm trong giỏ hàng
            </p>

            <div className="cart-container">
                <section className="cart-items">
                    {cartItems.map((item) => (
                        <article
                            className="cart-item"
                            key={item.ProductID}
                        >
                            <div className="cart-item-image">
                                {item.ImageURL ? (
                                    <img
                                        src={item.ImageURL}
                                        alt={item.ProductName}
                                    />
                                ) : (
                                    <ShoppingCart size={35} />
                                )}
                            </div>

                            <div className="cart-item-info">
                                <h3>{item.ProductName}</h3>

                                <p>{item.CategoryName}</p>

                                <strong>
                                    {formatPrice(item.Price)}
                                </strong>

                                <div className="cart-quantity">
                                    <button
                                        onClick={() =>
                                            updateQuantity(
                                                item.ProductID,
                                                item.Quantity - 1
                                            )
                                        }
                                        disabled={item.Quantity <= 1}
                                    >
                                        <Minus size={15} />
                                    </button>

                                    <span>{item.Quantity}</span>

                                    <button
                                        onClick={() =>
                                            updateQuantity(
                                                item.ProductID,
                                                item.Quantity + 1
                                            )
                                        }
                                        disabled={
                                            item.Quantity >= item.StockQuantity
                                        }
                                    >
                                        <Plus size={15} />
                                    </button>
                                </div>
                            </div>

                            <div className="cart-item-actions">
                                <strong>
                                    {formatPrice(
                                        item.Price * item.Quantity
                                    )}
                                </strong>

                                <button
                                    className="remove-cart-item"
                                    onClick={() =>
                                        removeFromCart(item.ProductID)
                                    }
                                >
                                    <Trash2 size={17} />
                                    Xóa
                                </button>
                            </div>
                        </article>
                    ))}
                </section>

                <aside className="cart-summary">
                    <h2>Tổng đơn hàng</h2>

                    <div className="summary-row">
                        <span>Số lượng sản phẩm</span>
                        <span>{cartCount}</span>
                    </div>

                    <div className="summary-total">
                        <span>Tổng tiền</span>
                        <strong>{formatPrice(cartTotal)}</strong>
                    </div>

                    <Link
                        to="/checkout"
                        className="checkout-button"
                    >
                        Tiến hành đặt hàng
                    </Link>

                    <button
                        className="clear-cart-button"
                        onClick={() => {
                            if (
                                window.confirm(
                                    "Bạn có chắc muốn xóa toàn bộ giỏ hàng?"
                                )
                            ) {
                                clearCart();
                            }
                        }}
                    >
                        Xóa toàn bộ giỏ hàng
                    </button>

                    <Link
                        to="/products"
                        className="continue-shopping"
                    >
                        Tiếp tục mua sắm
                    </Link>
                </aside>
            </div>
        </main>
    );
}

export default Cart;

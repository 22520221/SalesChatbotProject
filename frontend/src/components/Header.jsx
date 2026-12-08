import { Link, useNavigate } from "react-router-dom";

import {
    Search,
    ShoppingCart,
    User,
    Store,
    LogOut
} from "lucide-react";

import { useCart } from "../contexts/CartContext";
import { useAuth } from "../contexts/AuthContext";

import "./Header.css";

function Header() {
    const navigate = useNavigate();

    const { cartCount } = useCart();

    const {
        customer,
        isAuthenticated,
        loading,
        authError,
        logout
    } = useAuth();

    // Xử lý đăng xuất
    const handleLogout = () => {
        logout();

        navigate("/login", {
            replace: true
        });
    };

    return (
        <>
            <header className="header">
                <div className="header-container">

                    <Link to="/" className="logo">
                        <img
                            src="/logo.jpg"
                            alt="Calm & Focus"
                            className="logo-img"
                        />
                        <span>Calm &amp; Focus</span>
                    </Link>

                    <div className="search-box">
                        <input
                            type="text"
                            placeholder="Tìm kiếm sản phẩm..."
                        />

                        <button aria-label="Tìm kiếm">
                            <Search size={20} />
                        </button>
                    </div>

                    <div className="header-actions">

                        {/* Trạng thái tài khoản */}

                        {loading ? (
                            <div className="header-action">
                                <User size={22} />
                                <span>Đang xác thực...</span>
                            </div>
                        ) : isAuthenticated ? (
                            <>
                                <Link
                                    to="/profile"
                                    className="header-action customer-account"
                                    title="Xem thông tin cá nhân"
                                >
                                    <User size={22} />

                                    <span className="customer-name">
                                        {customer.FullName}
                                    </span>
                                </Link>

                                <button
                                    type="button"
                                    className="header-action logout-button"
                                    onClick={handleLogout}
                                >
                                    <LogOut size={22} />
                                    <span>Đăng xuất</span>
                                </button>
                            </>
                        ) : (
                            <Link
                                to="/login"
                                className="header-action"
                                title={authError || "Đăng nhập"}
                            >
                                <User size={22} />

                                <span>
                                    {authError
                                        ? "Đăng nhập lại"
                                        : "Tài khoản"}
                                </span>
                            </Link>
                        )}

                        {/* Giỏ hàng */}

                        <Link
                            to="/cart"
                            className="header-action cart-button"
                        >
                            <ShoppingCart size={22} />

                            <span>
                                Giỏ hàng

                                {cartCount > 0 && (
                                    <span className="cart-count-badge">
                                        {cartCount}
                                    </span>
                                )}
                            </span>
                        </Link>

                    </div>
                </div>
            </header>

            <nav className="navbar">
                <div className="navbar-container">
                    <Link to="/">Trang chủ</Link>
                    <Link to="/products">Sản phẩm</Link>
                    <Link to="/orders">Theo dõi đơn hàng</Link>
                    <Link to="/policies">Chính sách</Link>
                </div>
            </nav>
        </>
    );
}

export default Header;
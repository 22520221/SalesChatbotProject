
import { Link } from "react-router-dom";
import { Search, ShoppingCart, User, Store } from "lucide-react";

import { useCart } from "../contexts/CartContext";

import "./Header.css";

function Header() {
    const { cartCount } = useCart();

    return (
        <>
            <header className="header">
                <div className="header-container">
                    <Link to="/" className="logo">
                        <Store size={30} />
                        <span>SalesChatbot</span>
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
                        <Link to="/login" className="header-action">
                            <User size={22} />
                            <span>Tài khoản</span>
                        </Link>

                        <Link to="/cart" className="header-action cart-button">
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
                    <Link to="/policies">Chính sách</Link>
                </div>
            </nav>
        </>
    );
}

export default Header;

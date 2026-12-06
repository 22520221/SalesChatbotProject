
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Laptop,
    Smartphone,
    Headphones,
    Keyboard,
    ArrowRight,
    ShoppingBag,
    Watch
} from "lucide-react";

import { getCategories } from "../services/categoryService";
import { getProducts } from "../services/productService";

import "./Home.css";

const getCategoryIcon = (categoryName) => {
    const name = categoryName.toLowerCase();

    if (name.includes("laptop")) return Laptop;
    if (name.includes("điện thoại")) return Smartphone;
    if (name.includes("đồng hồ")) return Watch;

    return Keyboard;
};

function Home() {
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadHomeData = async () => {
            try {
                setLoading(true);
                setError("");

                const [categoryData, productData] = await Promise.all([
                    getCategories(),
                    getProducts()
                ]);

                setCategories(categoryData);
                setProducts(productData);
            } catch (err) {
                console.error("Lỗi tải dữ liệu trang chủ:", err);
                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Không thể tải dữ liệu từ máy chủ!"
                );
            } finally {
                setLoading(false);
            }
        };

        loadHomeData();
    }, []);

    const formatPrice = (price) => {
        return new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND"
        }).format(price);
    };

    return (
        <main className="home">

            <section className="hero">
                <div className="hero-content">
                    <span className="hero-label">
                        CHÀO MỪNG ĐẾN VỚI CALM &amp; FOCUS
                    </span>

                    <h1>
                        Tập trung nhẹ nhàng
                        <br />
                        Cho cuộc sống cân bằng
                    </h1>

                    <p>
                        Khám phá các sản phẩm hỗ trợ ADHD, ghi chú và nhắc việc
                        giúp bạn giữ nhịp sống bình tĩnh và hiệu quả mỗi ngày.
                    </p>

                    <Link to="/products" className="hero-button">
                        Mua sắm ngay <ArrowRight size={18} />
                    </Link>
                </div>

                <div className="hero-icon">
                    <img
                        src="/logo.jpg"
                        alt="Calm & Focus"
                        className="hero-logo"
                    />
                </div>
            </section>

            <section className="category-section">
                <div className="section-heading">
                    <div>
                        <h2>Danh mục sản phẩm</h2>
                        <p>Khám phá các danh mục tại cửa hàng</p>
                    </div>
                </div>

                {loading ? (
                    <p>Đang tải danh mục...</p>
                ) : (
                    <div className="category-grid">
                        {categories.map((category) => {
                            const Icon = getCategoryIcon(
                                category.CategoryName
                            );

                            return (
                                <Link
                                    to="/products"
                                    className="category-card"
                                    key={category.CategoryID}
                                >
                                    <Icon size={38} />
                                    <h3>{category.CategoryName}</h3>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </section>

            <section className="featured-section">
                <div className="section-heading">
                    <div>
                        <h2>Sản phẩm nổi bật</h2>
                        <p>Sản phẩm đang được kinh doanh tại cửa hàng</p>
                    </div>

                    <Link to="/products" className="view-all">
                        Xem tất cả <ArrowRight size={17} />
                    </Link>
                </div>

                {loading ? (
                    <div className="featured-placeholder">
                        Đang tải sản phẩm...
                    </div>
                ) : error ? (
                    <div className="featured-placeholder error-message">
                        {error}
                    </div>
                ) : products.length === 0 ? (
                    <div className="featured-placeholder">
                        Chưa có sản phẩm nào.
                    </div>
                ) : (
                    <div className="product-grid">
                        {products.slice(0, 4).map((product) => (
                            <div
                                className="product-card"
                                key={product.ProductID}
                            >
                                <div className="product-image">
                                    {product.ImageURL ? (
                                        <img
                                            src={product.ImageURL}
                                            alt={product.ProductName}
                                        />
                                    ) : (
                                        <ShoppingBag size={55} />
                                    )}
                                </div>

                                <div className="product-info">
                                    <span className="product-category">
                                        {product.CategoryName}
                                    </span>

                                    <h3>{product.ProductName}</h3>

                                    <p className="product-description">
                                        {product.Description}
                                    </p>

                                    <div className="product-price">
                                        {formatPrice(product.Price)}
                                    </div>

                                    <p className="product-stock">
                                        Còn {product.StockQuantity} sản phẩm
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {error && (
                <p className="home-error">
                    Không thể tải đầy đủ dữ liệu: {error}
                </p>
            )}

        </main>
    );
}

export default Home;

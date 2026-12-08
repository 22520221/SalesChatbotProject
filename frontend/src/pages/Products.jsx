
import { useEffect, useState } from "react";
import { Search, ShoppingBag } from "lucide-react";

import { getProducts } from "../services/productService";
import { getCategories } from "../services/categoryService";

import "./Products.css";

function Products() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                setError("");

                const [productData, categoryData] = await Promise.all([
                    getProducts(),
                    getCategories()
                ]);

                setProducts(productData);
                setCategories(categoryData);
            } catch (err) {
                console.error("Lỗi tải danh sách sản phẩm:", err);

                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Không thể tải danh sách sản phẩm!"
                );
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    const formatPrice = (price) => {
        return new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND"
        }).format(price);
    };

    const filteredProducts = products.filter((product) => {
        const matchesSearch = product.ProductName
            .toLowerCase()
            .includes(searchTerm.toLowerCase());

        const matchesCategory =
            selectedCategory === "all" ||
            product.CategoryID === Number(selectedCategory);

        return matchesSearch && matchesCategory;
    });

    return (
        <main className="products-page">
            <div className="products-heading">
                <h1>Danh sách sản phẩm</h1>
                <p>Khám phá các sản phẩm hỗ trợ tập trung và ADHD tại Calm &amp; Focus</p>
            </div>

            <section className="products-toolbar">
                <div className="products-search">
                    <Search size={20} />

                    <input
                        type="text"
                        placeholder="Tìm kiếm sản phẩm..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                >
                    <option value="all">Tất cả danh mục</option>

                    {categories.map((category) => (
                        <option
                            key={category.CategoryID}
                            value={category.CategoryID}
                        >
                            {category.CategoryName}
                        </option>
                    ))}
                </select>
            </section>

            {loading ? (
                <div className="products-message">
                    Đang tải danh sách sản phẩm...
                </div>
            ) : error ? (
                <div className="products-message error-message">
                    {error}
                </div>
            ) : filteredProducts.length === 0 ? (
                <div className="products-message">
                    Không tìm thấy sản phẩm phù hợp.
                </div>
            ) : (
                <>
                    <p className="products-count">
                        Tìm thấy {filteredProducts.length} sản phẩm
                    </p>

                    <section className="products-grid">
                        {filteredProducts.map((product) => (
                            <article
                                className="product-card"
                                key={product.ProductID}
                                onClick={() => window.location.href = `/products/${product.ProductID}`}
                                style={{ cursor: "pointer" }}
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
                            </article>
                        ))}
                    </section>
                </>
            )}
        </main>
    );
}

export default Products;

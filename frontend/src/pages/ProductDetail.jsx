
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ShoppingBag, ArrowLeft } from "lucide-react";

import { useCart } from "../contexts/CartContext";
import { getProducts } from "../services/productService";

import "./ProductDetail.css";

function ProductDetail() {
    const { addToCart } = useCart();
    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        const loadProduct = async () => {
            try {
                setLoading(true);
                setError("");

                const products = await getProducts();

                const foundProduct = products.find(
                    (item) => item.ProductID === Number(id)
                );

                if (!foundProduct) {
                    setError("Không tìm thấy sản phẩm!");
                    return;
                }

                setProduct(foundProduct);
            } catch (err) {
                console.error("Lỗi tải chi tiết sản phẩm:", err);

                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Không thể tải thông tin sản phẩm!"
                );
            } finally {
                setLoading(false);
            }
        };

        loadProduct();
    }, [id]);

    const formatPrice = (price) => {
        return new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND"
        }).format(price);
    };

    const handleQuantityChange = (value) => {
        const newQuantity = Number(value);

        if (
            Number.isInteger(newQuantity) &&
            newQuantity >= 1 &&
            product &&
            newQuantity <= product.StockQuantity
        ) {
            setQuantity(newQuantity);
        }
    };

    if (loading) {
        return (
            <main className="product-detail-page">
                <div className="product-detail-message">
                    Đang tải thông tin sản phẩm...
                </div>
            </main>
        );
    }

    if (error || !product) {
        return (
            <main className="product-detail-page">
                <div className="product-detail-message error-message">
                    {error || "Không tìm thấy sản phẩm!"}
                </div>

                <Link to="/products" className="back-link">
                    <ArrowLeft size={18} />
                    Quay lại sản phẩm
                </Link>
            </main>
        );
    }

    return (
        <main className="product-detail-page">
            <Link to="/products" className="back-link">
                <ArrowLeft size={18} />
                Quay lại sản phẩm
            </Link>

            <section className="product-detail-container">
                <div className="product-detail-image">
                    {product.ImageURL ? (
                        <img
                            src={product.ImageURL}
                            alt={product.ProductName}
                        />
                    ) : (
                        <ShoppingBag size={100} />
                    )}
                </div>

                <div className="product-detail-info">
                    <span className="detail-category">
                        {product.CategoryName}
                    </span>

                    <h1>{product.ProductName}</h1>

                    <div className="detail-price">
                        {formatPrice(product.Price)}
                    </div>

                    <p className="detail-description">
                        {product.Description || "Chưa có mô tả sản phẩm."}
                    </p>

                    <p className="detail-stock">
                        Số lượng còn lại: {product.StockQuantity}
                    </p>

                    {product.StockQuantity > 0 ? (
                        <>
                            <div className="quantity-selector">
                                <label htmlFor="quantity">
                                    Số lượng:
                                </label>

                                <input
                                    id="quantity"
                                    type="number"
                                    min="1"
                                    max={product.StockQuantity}
                                    value={quantity}
                                    onChange={(e) =>
                                        handleQuantityChange(e.target.value)
                                    }
                                />
                            </div>

                            <button
                                className="add-to-cart-button"
                                disabled={quantity > product.StockQuantity}
                                onClick={() => {
                                    addToCart(product, quantity);
                                    alert("Đã thêm sản phẩm vào giỏ hàng!");
                                }}
                            >
                                <ShoppingBag size={20} />
                                Thêm vào giỏ hàng
                            </button>
                        </>
                    ) : (
                        <p className="out-of-stock">
                            Sản phẩm đã hết hàng.
                        </p>
                    )}
                </div>
            </section>
        </main>
    );
}

export default ProductDetail;

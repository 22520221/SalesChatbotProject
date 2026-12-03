
import { Routes, Route } from "react-router-dom";

import Header from "./components/Header";
import Footer from "./components/Footer";
import ChatbotWidget from "./components/ChatbotWidget";

import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";

import "./App.css";

function Placeholder({ title }) {
    return (
        <main className="placeholder-page">
            <h2>{title}</h2>
            <p>Trang đang được xây dựng. Vui lòng quay lại sau!</p>
        </main>
    );
}

function App() {
    return (
        <>
            <Header />

            <Routes>
                <Route path="/" element={<Home />} />

                <Route
                    path="/products"
                    element={<Products />}
                />

                <Route
                    path="/products/:id"
                    element={<ProductDetail />}
                />

                <Route
                    path="/cart"
                    element={<Cart />}
                />

                <Route
                    path="/policies"
                    element={<Placeholder title="Chính sách cửa hàng" />}
                />

                <Route
                    path="/login"
                    element={<Placeholder title="Đăng nhập" />}
                />

                <Route
                    path="*"
                    element={<Placeholder title="Không tìm thấy trang" />}
                />
            </Routes>

            <Footer />
            <ChatbotWidget />
        </>
    );
}

export default App;

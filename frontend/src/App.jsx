import { Routes, Route } from "react-router-dom";

import Header from "./components/Header";
import Footer from "./components/Footer";
import ChatbotWidget from "./components/ChatbotWidget";

import Profile from "./pages/Profile";
import Addresses from "./pages/Addresses";
import Policies from "./pages/Policies";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Orders from "./pages/Orders";
import Checkout from "./pages/Checkout";
import Payment from "./pages/Payment";
import Register from "./pages/Register";
import Login from "./pages/Login";

// Import các trang Admin (Mục 6.2)
import AdminLogin from "./pages/admin/AdminLogin";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminPayments from "./pages/admin/AdminPayments";
import AdminPolicies from "./pages/admin/AdminPolicies";
import AdminConversations from "./pages/admin/AdminConversation";

import "./App.css";

function Placeholder({ title }) {
    return (
        <main className="placeholder-page">
            <h2>{title}</h2>
            <p>Trang đang được xây dựng. Vui lòng quay lại sau!</p>
        </main>
    );
}

// Gom toàn bộ giao diện Website khách hàng (có Header và Footer) vào đây
function StorefrontLayout() {
    return (
        <>
            <Header />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/products" element={<Products />} />
                <Route path="/products/:id" element={<ProductDetail />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/orders" element={<Orders />} />
                <Route
                path="/checkout"
                element={
                    <ProtectedRoute>
                        <Checkout />
                    </ProtectedRoute>}/>
                    <Route
                        path="/payment/:id"
                        element={
                            <ProtectedRoute>
                                <Payment />
                            </ProtectedRoute>
                        }
                    />
                <Route path="/policies" element={<Policies />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <Profile />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/profile/addresses"
                    element={
                        <ProtectedRoute>
                            <Addresses />
                        </ProtectedRoute>
                    }
                />
                <Route path="*" element={<Placeholder title="Không tìm thấy trang" />} />
            </Routes>
            <Footer />
            <ChatbotWidget />
        </>
    );
}

function App() {
    return (
        <Routes>
            {/* 1. Nhánh đường dẫn của Admin (Dùng khung AdminLayout, KHÔNG có Header/Footer khách hàng) */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="categories" element={<AdminCategories />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="customers" element={<AdminCustomers />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="payments" element={<AdminPayments />} />
                <Route path="policies" element={<AdminPolicies />} />
                <Route path="conversations" element={<AdminConversations />} />
            </Route>

            {/* 2. Tất cả các đường dẫn còn lại sẽ chạy vào giao diện khách hàng */}
            <Route path="/*" element={<StorefrontLayout />} />
        </Routes>
    );
}

export default App;

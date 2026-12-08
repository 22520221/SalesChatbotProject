import { useState } from "react";
import {
    Link,
    useNavigate,
    useLocation
} from "react-router-dom";

import { useAuth } from "../contexts/AuthContext";

import "./Auth.css";

export default function Login() {
    const navigate = useNavigate();
    const location = useLocation();

    const { login } = useAuth();

    // Xác định trang cần quay lại sau khi đăng nhập
    const from = location.state?.from;

    const pathname = from?.pathname;

    const redirectTo =
        typeof pathname === "string" &&
        pathname.startsWith("/") &&
        !pathname.startsWith("//") &&
        !pathname.includes("\\") &&
        !["/login", "/register", "/admin"].includes(pathname) &&
        !pathname.startsWith("/admin/")
            ? {
                pathname,
                search: from.search || "",
                hash: from.hash || ""
            }
            : "/";

    const [formData, setFormData] = useState({
        email: location.state?.email || "",
        password: ""
    });

    const [successMessage, setSuccessMessage] = useState(
        location.state?.message || ""
    );

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));

        setError("");
    };

    const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");
    setSuccessMessage("");

    try {
        setLoading(true);

        const response = await login({
            email: formData.email.trim().toLowerCase(),
            password: formData.password
        });

        if (response.success && response.data?.token) {

            navigate(redirectTo, {
                replace: true
            });

        } else {
            setError(
                response.message || "Đăng nhập thất bại!"
            );
        }

    } catch (err) {
        setError(
            err.response?.data?.message ||
            "Không thể kết nối đến máy chủ!"
        );
    } finally {
        setLoading(false);
    }
};

    return (
        <main className="auth-page">
            <div className="auth-card">

                <div className="auth-header">
                    <h1>Đăng nhập</h1>

                    <p>
                        Chào mừng bạn quay trở lại Calm &amp; Focus.
                    </p>
                </div>

                {successMessage && (
                    <div className="auth-success" role="status">
                        {successMessage}
                    </div>
                )}

                {error && (
                    <div className="auth-error" role="alert">
                        {error}
                    </div>
                )}

                <form
                    className="auth-form"
                    onSubmit={handleSubmit}
                >
                    <div className="auth-field">
                        <label htmlFor="email">
                            Email *
                        </label>

                        <input
                            id="email"
                            type="email"
                            name="email"
                            placeholder="Nhập địa chỉ email"
                            value={formData.email}
                            onChange={handleChange}
                            maxLength={150}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="password">
                            Mật khẩu *
                        </label>

                        <input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            name="password"
                            placeholder="Nhập mật khẩu"
                            value={formData.password}
                            onChange={handleChange}
                            autoComplete="current-password"
                            required
                        />
                    </div>

                    <label className="auth-checkbox">
                        <input
                            type="checkbox"
                            checked={showPassword}
                            onChange={(e) =>
                                setShowPassword(e.target.checked)
                            }
                        />

                        Hiển thị mật khẩu
                    </label>

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Đang đăng nhập..."
                            : "Đăng nhập"}
                    </button>
                </form>

                <div className="auth-footer">
                    Chưa có tài khoản?{" "}

                    <Link to="/register">
                        Đăng ký ngay
                    </Link>
                </div>

            </div>
        </main>
    );
}
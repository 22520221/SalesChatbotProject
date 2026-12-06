import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerCustomer } from "../services/customerAuthService";
import "./Auth.css";

export default function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: ""
    });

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

        // Kiểm tra họ tên
        if (!formData.fullName.trim()) {
            setError("Vui lòng nhập họ và tên!");
            return;
        }

        // Kiểm tra mật khẩu
        if (formData.password.length < 8) {
            setError("Mật khẩu phải có ít nhất 8 ký tự!");
            return;
        }

        if (new TextEncoder().encode(formData.password).length > 72) {
            setError("Mật khẩu không được vượt quá 72 byte!");
            return;
        }

        // Kiểm tra xác nhận mật khẩu
        if (formData.password !== formData.confirmPassword) {
            setError("Mật khẩu xác nhận không khớp!");
            return;
        }

        try {
            setLoading(true);

            const response = await registerCustomer({
                fullName: formData.fullName.trim(),
                email: formData.email.trim().toLowerCase(),
                phone: formData.phone.trim() || null,
                password: formData.password
            });

            if (response.success) {
                navigate("/login", {
                    replace: true,
                    state: {
                        message: "Đăng ký thành công! Vui lòng đăng nhập.",
                        email: formData.email.trim().toLowerCase()
                    }
                });
            } else {
                setError(
                    response.message || "Đăng ký thất bại!"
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
                    <h1>Đăng ký tài khoản</h1>
                    <p>
                        Tạo tài khoản để mua sắm tại Calm &amp; Focus.
                    </p>
                </div>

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
                        <label htmlFor="fullName">
                            Họ và tên *
                        </label>

                        <input
                            id="fullName"
                            type="text"
                            name="fullName"
                            placeholder="Nhập họ và tên"
                            value={formData.fullName}
                            onChange={handleChange}
                            maxLength={150}
                            autoComplete="name"
                            required
                        />
                    </div>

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
                        <label htmlFor="phone">
                            Số điện thoại
                        </label>

                        <input
                            id="phone"
                            type="tel"
                            name="phone"
                            placeholder="Nhập số điện thoại"
                            value={formData.phone}
                            onChange={handleChange}
                            maxLength={20}
                            autoComplete="tel"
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
                            minLength={8}
                            maxLength={72}
                            autoComplete="new-password"
                            required
                        />

                        <small>
                            Mật khẩu phải có ít nhất 8 ký tự.
                        </small>
                    </div>

                    <div className="auth-field">
                        <label htmlFor="confirmPassword">
                            Xác nhận mật khẩu *
                        </label>

                        <input
                            id="confirmPassword"
                            type={showPassword ? "text" : "password"}
                            name="confirmPassword"
                            placeholder="Nhập lại mật khẩu"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            maxLength={72}
                            autoComplete="new-password"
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
                            ? "Đang đăng ký..."
                            : "Đăng ký tài khoản"}
                    </button>
                </form>

                <div className="auth-footer">
                    Đã có tài khoản?{" "}
                    <Link to="/login">
                        Đăng nhập
                    </Link>
                </div>

            </div>
        </main>
    );
}
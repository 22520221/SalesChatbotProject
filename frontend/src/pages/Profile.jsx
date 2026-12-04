import { useState, useEffect } from "react";
import { User, Mail, Phone, CalendarDays, Save } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { Link } from "react-router-dom";
import { MapPin, ChevronRight } from "lucide-react";
import "./Profile.css";


function Profile() {
    const { customer, updateProfile } = useAuth();

    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        phone: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    // Đồng bộ thông tin từ AuthContext
    useEffect(() => {
        if (customer) {
            setFormData({
                fullName: customer.FullName || "",
                email: customer.Email || "",
                phone: customer.Phone || ""
            });
        }
    }, [customer]);

    // Xử lý thay đổi dữ liệu
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));

        setError("");
        setSuccessMessage("");
    };

    // Cập nhật thông tin cá nhân
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading) return;

        setError("");
        setSuccessMessage("");

        const fullName = formData.fullName.trim();
        const email = formData.email.trim().toLowerCase();
        const phone = formData.phone.trim();

        // Kiểm tra họ và tên
        if (!fullName || fullName.length > 150) {
            setError(
                "Họ và tên không được để trống và tối đa 150 ký tự!"
            );
            return;
        }

        // Kiểm tra Email
        if (
            email.length > 150 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ) {
            setError("Email không hợp lệ!");
            return;
        }

        // Kiểm tra số điện thoại
        if (phone.length > 20) {
            setError("Số điện thoại tối đa 20 ký tự!");
            return;
        }

        try {
            setLoading(true);

            const response = await updateProfile({
                fullName,
                email,
                phone: phone || null
            });

            if (response.success) {
                setSuccessMessage(
                    "Cập nhật thông tin cá nhân thành công!"
                );
            } else {
                setError(
                    response.message ||
                    "Cập nhật thông tin thất bại!"
                );
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Không thể kết nối đến máy chủ!"
            );
        } finally {
            setLoading(false);
        }
    };

    // Định dạng ngày đăng ký
    const formatDate = (date) => {
        if (!date) return "Chưa có thông tin";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Chưa có thông tin";
        }

        return parsedDate.toLocaleDateString("vi-VN");
    };

    if (!customer) {
        return null;
    }

    return (
        <main className="profile-page">
            <div className="profile-container">

                <div className="profile-heading">
                    <h1>Tài khoản của tôi</h1>
                    <p>Quản lý thông tin tài khoản cá nhân</p>
                </div>

                {/* Thông tin tổng quan */}
                <section className="profile-summary">
                    <div className="profile-avatar">
                        <User size={36} />
                    </div>

                    <div className="profile-summary-info">
                        <h2>{customer.FullName}</h2>

                        <span className="profile-role">
                            Khách hàng
                        </span>

                        <p className="profile-created-date">
                            <CalendarDays size={16} />

                            Thành viên từ{" "}
                            {formatDate(customer.CreatedAt)}
                        </p>
                    </div>
                </section>

                {/* Form thông tin cá nhân */}
                <section className="profile-card">
                    <h2>Thông tin cá nhân</h2>

                    <p className="profile-description">
                        Cập nhật thông tin liên hệ của bạn.
                    </p>

                    {error && (
                        <div
                            className="profile-error"
                            role="alert"
                        >
                            {error}
                        </div>
                    )}

                    {successMessage && (
                        <div
                            className="profile-success"
                            role="status"
                        >
                            {successMessage}
                        </div>
                    )}

                    <form
                        className="profile-form"
                        onSubmit={handleSubmit}
                    >

                        {/* Họ và tên */}
                        <div className="profile-field">
                            <label htmlFor="fullName">
                                <User size={18} />
                                Họ và tên
                            </label>

                            <input
                                id="fullName"
                                type="text"
                                name="fullName"
                                value={formData.fullName}
                                onChange={handleChange}
                                placeholder="Nhập họ và tên"
                                maxLength={150}
                                disabled={loading}
                                required
                            />
                        </div>

                        {/* Email */}
                        <div className="profile-field">
                            <label htmlFor="email">
                                <Mail size={18} />
                                Email
                            </label>

                            <input
                                id="email"
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Nhập Email"
                                maxLength={150}
                                disabled={loading}
                                required
                            />
                        </div>

                        {/* Số điện thoại */}
                        <div className="profile-field">
                            <label htmlFor="phone">
                                <Phone size={18} />
                                Số điện thoại
                            </label>

                            <input
                                id="phone"
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="Nhập số điện thoại"
                                maxLength={20}
                                disabled={loading}
                            />
                        </div>

                        <button
                            type="submit"
                            className="profile-save-button"
                            disabled={loading}
                        >
                            <Save size={18} />

                            {loading
                                ? "Đang lưu..."
                                : "Lưu thay đổi"}
                        </button>

                    </form>
                </section>

                <Link
                    to="/profile/addresses"
                    className="profile-address-link"
                >
                    <div className="profile-address-icon">
                        <MapPin size={24} />
                    </div>

                    <div className="profile-address-content">
                        <h3>Địa chỉ giao hàng</h3>
                        <p>Quản lý địa chỉ nhận hàng của bạn</p>
                    </div>

                    <ChevronRight
                        size={22}
                        className="profile-address-arrow"
                    />
                </Link>
            </div>
        </main>
    );
}

export default Profile;
import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "../contexts/AuthContext";

function ProtectedRoute({ children }) {
    const location = useLocation();

    const {
        isAuthenticated,
        loading,
        authError,
        token
    } = useAuth();

    // Đang kiểm tra phiên đăng nhập
    if (loading) {
        return (
            <main className="protected-route-status">
                <p>Đang xác thực tài khoản...</p>
            </main>
        );
    }

    // Không thể xác thực do lỗi kết nối hoặc máy chủ
    if (token && authError) {
        return (
            <main className="protected-route-status">
                <p>{authError}</p>

                <button
                    type="button"
                    onClick={() => window.location.reload()}
                >
                    Thử lại
                </button>
            </main>
        );
    }

    // Chưa đăng nhập
    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        );
    }

    // Đã đăng nhập
    return children;
}

export default ProtectedRoute;
import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import {
    loginCustomer,
    getCurrentCustomer,
    updateCustomerProfile
} from "../services/customerAuthService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [customer, setCustomer] = useState(null);

    const [token, setToken] = useState(
        () => localStorage.getItem("customerToken")
    );

    const [loading, setLoading] = useState(true);

    const [authError, setAuthError] = useState("");

    // Kiểm tra phiên đăng nhập khi mở hoặc tải lại Website
    useEffect(() => {
        let active = true;

        const checkAuth = async () => {

            if (!token) {
                setCustomer(null);
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setAuthError("");

                const response = await getCurrentCustomer(token);

                if (!active) return;

                if (response.success) {
                    setCustomer(response.data);
                } else {
                    setCustomer(null);
                    setAuthError("Không thể xác thực tài khoản!");
                }

            } catch (error) {

                if (!active) return;

                const status = error.response?.status;

                setCustomer(null);

                // Token hết hạn, sai quyền hoặc tài khoản không tồn tại
                if ([401, 403, 404].includes(status)) {
                    localStorage.removeItem("customerToken");
                    setToken(null);
                } else {
                    setAuthError(
                        "Không thể kiểm tra phiên đăng nhập!"
                    );
                }

            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        checkAuth();

        return () => {
            active = false;
        };

    }, [token]);

    // Đăng nhập khách hàng
    const login = async (credentials) => {

        const response = await loginCustomer(credentials);

        if (response.success && response.data?.token) {

            const newToken = response.data.token;

            localStorage.setItem(
                "customerToken",
                newToken
            );

            setToken(newToken);
            setCustomer(response.data.customer);
            setAuthError("");
        }

        return response;
    };

    // Cập nhật thông tin cá nhân khách hàng
    const updateProfile = async (customerData) => {
        if (!token) {
            throw new Error("Bạn chưa đăng nhập!");
        }

        try {
            const response = await updateCustomerProfile(
                token,
                customerData
            );

            if (response.success && response.data) {
                setCustomer(response.data);
            }

            return response;

        } catch (error) {
            const status = error.response?.status;

            // Xử lý phiên đăng nhập không còn hợp lệ
            if ([401, 403, 404].includes(status)) {
                logout();
            }

            throw error;
        }
    };

    // Đăng xuất khách hàng
    const logout = () => {

        localStorage.removeItem("customerToken");

        setToken(null);
        setCustomer(null);
        setAuthError("");
        setLoading(false);
    };

    // Kiểm tra trạng thái đăng nhập
    const isAuthenticated = Boolean(token && customer);

    return (
        <AuthContext.Provider
            value={{
                customer,
                token,
                loading,
                authError,
                isAuthenticated,
                login,
                logout,
                updateProfile
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// Hook sử dụng AuthContext
export function useAuth() {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth phải được sử dụng bên trong AuthProvider!"
        );
    }

    return context;
}
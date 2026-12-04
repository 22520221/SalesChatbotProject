import axios from "axios";

const adminApi = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api",
    headers: {
        "Content-Type": "application/json"
    }
});

// Tự động đính kèm JWT Token
adminApi.interceptors.request.use((config) => {
    const token = localStorage.getItem("adminToken");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Xử lý lỗi xác thực
adminApi.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const isLoginRequest = error.config?.url === "/auth/login";

        if (status === 401 && !isLoginRequest) {
            localStorage.removeItem("adminToken");
            window.location.href = "/admin/login";
        }

        return Promise.reject(error);
    }
);

export default adminApi;
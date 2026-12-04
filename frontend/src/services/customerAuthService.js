import api from "./api";

// Đăng ký tài khoản khách hàng
export const registerCustomer = async (customerData) => {
    const response = await api.post(
        "/customers/register",
        customerData
    );

    return response.data;
};

// Đăng nhập khách hàng
export const loginCustomer = async (credentials) => {
    const response = await api.post(
        "/customers/login",
        credentials
    );

    return response.data;
};

// Lấy thông tin khách hàng đang đăng nhập
export const getCurrentCustomer = async (token) => {
    const response = await api.get("/customers/me", {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    return response.data;
};

// Cập nhật thông tin cá nhân khách hàng
export const updateCustomerProfile = async (token, customerData) => {
    const response = await api.put(
        "/customers/me",
        customerData,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return response.data;
};
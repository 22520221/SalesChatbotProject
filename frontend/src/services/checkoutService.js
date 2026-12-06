import api from "./api";

// Tạo đơn hàng
export const createCheckout = async (token, orderData) => {
    const response = await api.post(
        "/checkout",
        orderData,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return response.data;
};

// Lấy thông tin thanh toán
export const getCheckoutById = async (token, orderId) => {
    const response = await api.get(
        `/checkout/${orderId}`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return response.data;
};

// Xác nhận thanh toán mô phỏng
export const simulatePayment = async (token, orderId) => {
    const response = await api.post(
        `/checkout/${orderId}/pay`,
        {},
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return response.data;
};
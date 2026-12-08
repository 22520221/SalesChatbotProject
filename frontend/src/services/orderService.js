import api from "./api";

export const getMyOrders = async (token) => {
    const response = await api.get("/orders/my", {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    if (!response.data.success) {
        throw new Error(response.data.message || "Không thể tải danh sách đơn hàng!");
    }

    return response.data.data || [];
};

export const trackOrder = async ({ orderCode, phone }) => {
    const response = await api.post("/orders/track", {
        orderCode,
        phone
    });

    if (!response.data.success) {
        throw new Error(response.data.message || "Không tìm thấy đơn hàng!");
    }

    return response.data.data;
};

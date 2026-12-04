import api from "./api";

// Lấy danh sách địa chỉ cá nhân
export const getMyAddresses = async (token) => {
    const response = await api.get(
        "/customers/me/addresses",
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return response.data;
};

// Thêm địa chỉ mới
export const createMyAddress = async (token, addressData) => {
    const response = await api.post(
        "/customers/me/addresses",
        addressData,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return response.data;
};

// Cập nhật địa chỉ
export const updateMyAddress = async (
    token,
    addressId,
    addressData
) => {
    const response = await api.put(
        `/customers/me/addresses/${addressId}`,
        addressData,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return response.data;
};

// Xóa địa chỉ
export const deleteMyAddress = async (token, addressId) => {
    const response = await api.delete(
        `/customers/me/addresses/${addressId}`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return response.data;
};

// Thiết lập địa chỉ mặc định
export const setDefaultAddress = async (token, addressId) => {
    const response = await api.patch(
        `/customers/me/addresses/${addressId}/default`,
        null,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return response.data;
};
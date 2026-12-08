
import api from "./api";

// Lấy danh sách sản phẩm
export const getProducts = async () => {
    const response = await api.get("/products");

    if (!response.data.success) {
        throw new Error(response.data.message || "Không thể lấy danh sách sản phẩm!");
    }

    return response.data.data.filter(
        (product) => product.IsActive === true
    );
};

// Lấy chi tiết sản phẩm theo ID
export const getProductById = async (id) => {
    const response = await api.get(`/products/${id}`);

    if (!response.data.success) {
        throw new Error(response.data.message || "Không thể lấy thông tin sản phẩm!");
    }

    return response.data.data;
};

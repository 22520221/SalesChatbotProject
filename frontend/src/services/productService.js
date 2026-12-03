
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

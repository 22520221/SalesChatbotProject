
import api from "./api";

// Lấy danh sách danh mục
export const getCategories = async () => {
    const response = await api.get("/categories");

    if (!response.data.success) {
        throw new Error(response.data.message || "Không thể lấy danh sách danh mục!");
    }

    return response.data.data.filter(
        (category) => category.IsActive === true
    );
};

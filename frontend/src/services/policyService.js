import api from "./api";

export const getPolicies = async () => {
    const response = await api.get("/policies", {
        params: { isActive: 1 }
    });

    if (!response.data.success) {
        throw new Error(response.data.message || "Không thể tải danh sách chính sách!");
    }

    return response.data.data || [];
};

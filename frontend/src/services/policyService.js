import api from "./api";

// GET: Lay danh sach chinh sach cong khai
export const getPublicPolicies = async () => {
    const response = await api.get("/policies/public");

    return response.data;
};
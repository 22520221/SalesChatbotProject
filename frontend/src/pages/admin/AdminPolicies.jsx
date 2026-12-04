
import { useEffect, useState } from "react";
import adminApi from "../../services/adminApi";

const initialForm = {
    PolicyType: "SHIPPING",
    Title: "",
    Content: "",
    IsActive: true
};

const policyTypes = {
    SHIPPING: "Vận chuyển",
    PAYMENT: "Thanh toán",
    RETURN: "Đổi trả",
    WARRANTY: "Bảo hành",
    OTHER: "Khác"
};

export default function AdminPolicies() {
    const [policies, setPolicies] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({ ...initialForm });

    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // GET: Lay danh sach chinh sach
    const fetchPolicies = async () => {
        try {
            setLoading(true);

            const res = await adminApi.get("/policies");

            if (
                res.data.success &&
                Array.isArray(res.data.data)
            ) {
                setPolicies(res.data.data);
            } else {
                setError("Không thể tải danh sách chính sách!");
            }

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Lỗi khi tải danh sách chính sách!"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPolicies();
    }, []);

    // Cap nhat du lieu form
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));

        setError("");
        setSuccess("");
    };

    // Reset form
    const resetForm = () => {
        setEditingId(null);
        setForm({ ...initialForm });
    };

    // POST / PUT
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!form.PolicyType.trim()) {
            setError("Vui lòng chọn loại chính sách!");
            return;
        }

        if (!form.Title.trim()) {
            setError("Vui lòng nhập tiêu đề chính sách!");
            return;
        }

        if (!form.Content.trim()) {
            setError("Vui lòng nhập nội dung chính sách!");
            return;
        }

        try {
            setProcessing(true);

            const payload = {
                PolicyType: form.PolicyType.trim(),
                Title: form.Title.trim(),
                Content: form.Content.trim()
            };

            let res;

            if (editingId !== null) {
                res = await adminApi.put(
                    `/policies/${editingId}`,
                    {
                        ...payload,
                        IsActive: form.IsActive
                    }
                );
            } else {
                res = await adminApi.post(
                    "/policies",
                    payload
                );
            }

            if (!res.data.success) {
                setError(
                    res.data.message ||
                    "Không thể lưu chính sách!"
                );
                return;
            }

            setSuccess(res.data.message);

            resetForm();

            await fetchPolicies();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Lỗi khi lưu chính sách!"
            );
        } finally {
            setProcessing(false);
        }
    };

    // Chinh sua chinh sach
    const handleEdit = (policy) => {
        setEditingId(policy.PolicyID);

        setForm({
            PolicyType: policy.PolicyType,
            Title: policy.Title,
            Content: policy.Content,
            IsActive: Boolean(policy.IsActive)
        });

        setError("");
        setSuccess("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // DELETE: Vo hieu hoa chinh sach
    const handleDelete = async (policyId) => {
        const confirmed = window.confirm(
            "Bạn có chắc chắn muốn vô hiệu hóa chính sách này?"
        );

        if (!confirmed) return;

        try {
            setProcessing(true);
            setError("");
            setSuccess("");

            const res = await adminApi.delete(
                `/policies/${policyId}`
            );

            if (!res.data.success) {
                setError(
                    res.data.message ||
                    "Không thể vô hiệu hóa chính sách!"
                );
                return;
            }

            setSuccess(res.data.message);

            if (editingId === policyId) {
                resetForm();
            }

            await fetchPolicies();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Lỗi khi vô hiệu hóa chính sách!"
            );
        } finally {
            setProcessing(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return "-";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "-";
        }

        return parsedDate.toLocaleDateString("vi-VN");
    };

    return (
        <div>
            <h2>Quản lý Chính sách Bán hàng</h2>

            {/* Thong bao loi */}
            {error && (
                <div
                    style={{
                        padding: "12px",
                        marginBottom: "16px",
                        background: "#fef2f2",
                        color: "#dc2626",
                        borderRadius: "8px"
                    }}
                >
                    {error}
                </div>
            )}

            {/* Thong bao thanh cong */}
            {success && (
                <div
                    style={{
                        padding: "12px",
                        marginBottom: "16px",
                        background: "#f0fdf4",
                        color: "#16a34a",
                        borderRadius: "8px"
                    }}
                >
                    {success}
                </div>
            )}

            {/* Form */}
            <div className="admin-card">
                <form
                    onSubmit={handleSubmit}
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "12px"
                    }}
                >
                    <div className="form-group">
                        <label>Loại chính sách *</label>

                        <select
                            name="PolicyType"
                            value={form.PolicyType}
                            onChange={handleChange}
                            disabled={processing}
                            required
                        >
                            {Object.entries(policyTypes).map(
                                ([value, label]) => (
                                    <option
                                        key={value}
                                        value={value}
                                    >
                                        {label}
                                    </option>
                                )
                            )}

                            {!Object.hasOwn(
                                policyTypes,
                                form.PolicyType
                            ) && (
                                <option value={form.PolicyType}>
                                    {form.PolicyType}
                                </option>
                            )}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Tiêu đề chính sách *</label>

                        <input
                            type="text"
                            name="Title"
                            value={form.Title}
                            onChange={handleChange}
                            maxLength={200}
                            disabled={processing}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Nội dung chi tiết *</label>

                        <textarea
                            name="Content"
                            rows="4"
                            value={form.Content}
                            onChange={handleChange}
                            disabled={processing}
                            required
                        />
                    </div>

                    {/* Trang thai chi su dung khi cap nhat */}
                    {editingId !== null && (
                        <div className="form-group">
                            <label
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px"
                                }}
                            >
                                <input
                                    type="checkbox"
                                    name="IsActive"
                                    checked={form.IsActive}
                                    onChange={handleChange}
                                    disabled={processing}
                                    style={{ width: "auto" }}
                                />

                                Chính sách đang hoạt động
                            </label>
                        </div>
                    )}

                    <div>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={processing}
                        >
                            {processing
                                ? "Đang xử lý..."
                                : editingId !== null
                                    ? "Cập nhật chính sách"
                                    : "Thêm chính sách"}
                        </button>

                        {editingId !== null && (
                            <button
                                type="button"
                                className="btn btn-secondary"
                                disabled={processing}
                                style={{ marginLeft: "8px" }}
                                onClick={() => {
                                    resetForm();
                                    setError("");
                                    setSuccess("");
                                }}
                            >
                                Hủy
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* Danh sach chinh sach */}
            {loading ? (
                <div className="admin-card">
                    Đang tải danh sách chính sách...
                </div>
            ) : (
                <div style={{ overflowX: "auto" }}>
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Loại chính sách</th>
                                <th>Tiêu đề</th>
                                <th>Nội dung</th>
                                <th>Trạng thái</th>
                                <th>Ngày cập nhật</th>
                                <th style={{ width: "160px" }}>
                                    Hành động
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {policies.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        style={{
                                            textAlign: "center",
                                            padding: "24px"
                                        }}
                                    >
                                        Chưa có chính sách
                                    </td>
                                </tr>
                            ) : (
                                policies.map((policy) => (
                                    <tr key={policy.PolicyID}>
                                        <td>{policy.PolicyID}</td>

                                        <td>
                                            {policyTypes[
                                                policy.PolicyType
                                            ] || policy.PolicyType}
                                        </td>

                                        <td>
                                            <strong>
                                                {policy.Title}
                                            </strong>
                                        </td>

                                        <td
                                            style={{
                                                whiteSpace: "pre-wrap",
                                                overflowWrap: "anywhere"
                                            }}
                                        >
                                            {policy.Content}
                                        </td>

                                        <td>
                                            <span
                                                style={{
                                                    color: policy.IsActive
                                                        ? "#16a34a"
                                                        : "#dc2626",
                                                    fontWeight: 600
                                                }}
                                            >
                                                {policy.IsActive
                                                    ? "Hoạt động"
                                                    : "Vô hiệu hóa"}
                                            </span>
                                        </td>

                                        <td>
                                            {formatDate(
                                                policy.UpdatedAt
                                            )}
                                        </td>

                                        <td>
                                            <button
                                                className="btn btn-warning"
                                                disabled={processing}
                                                onClick={() =>
                                                    handleEdit(policy)
                                                }
                                            >
                                                Sửa
                                            </button>

                                            {policy.IsActive && (
                                                <button
                                                    className="btn btn-danger"
                                                    disabled={processing}
                                                    onClick={() =>
                                                        handleDelete(
                                                            policy.PolicyID
                                                        )
                                                    }
                                                >
                                                    Vô hiệu hóa
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

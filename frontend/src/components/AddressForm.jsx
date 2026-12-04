import { useState } from "react";
import { X, Save } from "lucide-react";

function AddressForm({
    address,
    onSubmit,
    onCancel,
    saving
}) {
    const [formData, setFormData] = useState({
        RecipientName: address?.RecipientName || "",
        Phone: address?.Phone || "",
        AddressDetail: address?.AddressDetail || "",
        Ward: address?.Ward || "",
        District: address?.District || "",
        Province: address?.Province || "",
        IsDefault: address?.IsDefault || false
    });

    const [error, setError] = useState("");

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value
        }));

        setError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (!formData.RecipientName.trim()) {
            setError("Vui lòng nhập tên người nhận!");
            return;
        }

        if (!formData.Phone.trim()) {
            setError("Vui lòng nhập số điện thoại!");
            return;
        }

        if (!formData.AddressDetail.trim()) {
            setError("Vui lòng nhập địa chỉ chi tiết!");
            return;
        }

        const addressData = {
            RecipientName: formData.RecipientName.trim(),
            Phone: formData.Phone.trim(),
            AddressDetail: formData.AddressDetail.trim(),
            Ward: formData.Ward.trim() || null,
            District: formData.District.trim() || null,
            Province: formData.Province.trim() || null,
            IsDefault: formData.IsDefault
        };

        await onSubmit(addressData);
    };

    return (
        <section className="address-form-card">

            <div className="address-form-header">
                <h2>
                    {address
                        ? "Chỉnh sửa địa chỉ"
                        : "Thêm địa chỉ mới"}
                </h2>

                <button
                    type="button"
                    className="address-form-close"
                    onClick={onCancel}
                    disabled={saving}
                    aria-label="Đóng biểu mẫu"
                >
                    <X size={22} />
                </button>
            </div>

            {error && (
                <div
                    className="address-alert address-error"
                    role="alert"
                >
                    {error}
                </div>
            )}

            <form
                className="address-form"
                onSubmit={handleSubmit}
            >
                <div className="address-form-grid">

                    <div className="address-form-group">
                        <label htmlFor="RecipientName">
                            Tên người nhận *
                        </label>

                        <input
                            id="RecipientName"
                            name="RecipientName"
                            type="text"
                            value={formData.RecipientName}
                            onChange={handleChange}
                            placeholder="Nhập tên người nhận"
                            maxLength={150}
                            disabled={saving}
                            required
                        />
                    </div>

                    <div className="address-form-group">
                        <label htmlFor="Phone">
                            Số điện thoại *
                        </label>

                        <input
                            id="Phone"
                            name="Phone"
                            type="tel"
                            value={formData.Phone}
                            onChange={handleChange}
                            placeholder="Nhập số điện thoại"
                            maxLength={20}
                            disabled={saving}
                            required
                        />
                    </div>

                    <div className="address-form-group">
                        <label htmlFor="Province">
                            Tỉnh/Thành phố
                        </label>

                        <input
                            id="Province"
                            name="Province"
                            type="text"
                            value={formData.Province}
                            onChange={handleChange}
                            placeholder="VD: TP. Hồ Chí Minh"
                            maxLength={100}
                            disabled={saving}
                        />
                    </div>

                    <div className="address-form-group">
                        <label htmlFor="District">
                            Quận/Huyện (nếu có)
                        </label>

                        <input
                            id="District"
                            name="District"
                            type="text"
                            value={formData.District}
                            onChange={handleChange}
                            placeholder="Nhập quận/huyện"
                            maxLength={100}
                            disabled={saving}
                        />
                    </div>

                    <div className="address-form-group address-form-full">
                        <label htmlFor="Ward">
                            Phường/Xã
                        </label>

                        <input
                            id="Ward"
                            name="Ward"
                            type="text"
                            value={formData.Ward}
                            onChange={handleChange}
                            placeholder="VD: Phường Sài Gòn"
                            maxLength={100}
                            disabled={saving}
                        />
                    </div>

                    <div className="address-form-group address-form-full">
                        <label htmlFor="AddressDetail">
                            Địa chỉ chi tiết *
                        </label>

                        <textarea
                            id="AddressDetail"
                            name="AddressDetail"
                            value={formData.AddressDetail}
                            onChange={handleChange}
                            placeholder="Số nhà, tên đường..."
                            rows={3}
                            maxLength={500}
                            disabled={saving}
                            required
                        />
                    </div>

                </div>

                <label className="address-form-checkbox">
                    <input
                        type="checkbox"
                        name="IsDefault"
                        checked={formData.IsDefault}
                        onChange={handleChange}
                        disabled={saving || Boolean(address?.IsDefault)}
                    />

                    Đặt làm địa chỉ mặc định
                </label>

                <div className="address-form-buttons">

                    <button
                        type="button"
                        className="address-cancel-btn"
                        onClick={onCancel}
                        disabled={saving}
                    >
                        Hủy
                    </button>

                    <button
                        type="submit"
                        className="address-save-btn"
                        disabled={saving}
                    >
                        <Save size={18} />

                        {saving
                            ? "Đang lưu..."
                            : "Lưu địa chỉ"}
                    </button>

                </div>

            </form>
        </section>
    );
}

export default AddressForm;
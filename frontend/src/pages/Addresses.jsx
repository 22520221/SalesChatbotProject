import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    MapPin,
    Plus,
    Pencil,
    Trash2,
    ArrowLeft,
    CheckCircle,
    Phone
} from "lucide-react";

import { useAuth } from "../contexts/AuthContext";

import AddressForm from "../components/AddressForm";

import {
    getMyAddresses,
    createMyAddress,
    updateMyAddress,
    deleteMyAddress,
    setDefaultAddress
} from "../services/customerAddressService";

import "./Addresses.css";

function Addresses() {
    const { token, logout } = useAuth();

    const [addresses, setAddresses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingAddress, setEditingAddress] = useState(null);

    // Xu ly loi API
    const handleError = (err, fallbackMessage) => {
        const status = err.response?.status;

        if (status === 401 || status === 403) {
            logout();
            return;
        }

        setError(
            err.response?.data?.message || fallbackMessage
        );
    };

    // Lay danh sach dia chi
    useEffect(() => {
        let active = true;

        const fetchAddresses = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getMyAddresses(token);

                if (active) {
                    setAddresses(response.data || []);
                }
            } catch (err) {
                if (active) {
                    const status = err.response?.status;

                    if (status === 401 || status === 403) {
                        logout();
                    } else {
                        setError(
                            err.response?.data?.message ||
                            "Không thể tải danh sách địa chỉ!"
                        );
                    }
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        if (token) {
            fetchAddresses();
        } else {
            setLoading(false);
        }

        return () => {
            active = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token]);

    // Tai lai danh sach sau khi thay doi
    const refreshAddresses = async () => {
        const response = await getMyAddresses(token);
        setAddresses(response.data || []);
    };

    // Mo form them dia chi
    const handleAdd = () => {
        setEditingAddress(null);
        setShowForm(true);
        setError("");
        setSuccess("");
    };

    // Mo form chinh sua
    const handleEdit = (address) => {
        setEditingAddress(address);
        setShowForm(true);
        setError("");
        setSuccess("");
    };

    // Dong form
    const handleCloseForm = () => {
        setShowForm(false);
        setEditingAddress(null);
    };

    // Them hoac cap nhat dia chi
const handleSaveAddress = async (addressData) => {
    try {
        setProcessing(true);
        setError("");
        setSuccess("");

        let response;

        if (editingAddress) {
            // Cap nhat dia chi
            response = await updateMyAddress(
                token,
                editingAddress.AddressID,
                addressData
            );
        } else {
            // Them dia chi moi
            response = await createMyAddress(
                token,
                addressData
            );
        }

        if (!response.success) {
            setError(
                response.message || "Không thể lưu địa chỉ!"
            );
            return;
        }

        setSuccess(response.message);

        handleCloseForm();

        try {
            await refreshAddresses();
        } catch (err) {
            handleError(
                err,
                "Đã lưu địa chỉ nhưng không thể tải lại danh sách!"
            );
        }

    } catch (err) {
        handleError(
            err,
            "Không thể lưu địa chỉ giao hàng!"
        );
    } finally {
        setProcessing(false);
    }
};

    // Xoa dia chi
    const handleDelete = async (addressId) => {
        const confirmed = window.confirm(
            "Bạn có chắc chắn muốn xóa địa chỉ này?"
        );

        if (!confirmed) return;

        try {
            setProcessing(true);
            setError("");
            setSuccess("");

            const response = await deleteMyAddress(
                token,
                addressId
            );

            setSuccess(response.message);
            await refreshAddresses();

        } catch (err) {
            handleError(err, "Không thể xóa địa chỉ!");
        } finally {
            setProcessing(false);
        }
    };

    // Thiet lap dia chi mac dinh
    const handleSetDefault = async (addressId) => {
        try {
            setProcessing(true);
            setError("");
            setSuccess("");

            const response = await setDefaultAddress(
                token,
                addressId
            );

            setSuccess(response.message);
            await refreshAddresses();

        } catch (err) {
            handleError(
                err,
                "Không thể thiết lập địa chỉ mặc định!"
            );
        } finally {
            setProcessing(false);
        }
    };

    // Dinh dang dia chi day du
    const formatAddress = (address) => {
        return [
            address.AddressDetail,
            address.Ward,
            address.District,
            address.Province
        ]
            .filter(Boolean)
            .join(", ");
    };

    return (
        <main className="addresses-page">
            <div className="addresses-container">

                <Link
                    to="/profile"
                    className="addresses-back"
                >
                    <ArrowLeft size={18} />
                    Quay lại tài khoản
                </Link>

                <div className="addresses-heading">
                    <div>
                        <h1>Địa chỉ giao hàng</h1>
                        <p>
                            Quản lý địa chỉ nhận hàng của bạn
                        </p>
                    </div>

                    <button
                        type="button"
                        className="address-add-btn"
                        onClick={handleAdd}
                        disabled={processing}
                    >
                        <Plus size={20} />
                        Thêm địa chỉ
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

                {success && (
                    <div
                        className="address-alert address-success"
                        role="status"
                    >
                        <CheckCircle size={18} />
                        {success}
                    </div>
                )}

                {loading ? (
                    <div className="addresses-loading">
                        Đang tải danh sách địa chỉ...
                    </div>
                ) : addresses.length === 0 ? (
                    <div className="addresses-empty">
                        <MapPin size={48} />

                        <h3>Chưa có địa chỉ giao hàng</h3>

                        <p>
                            Hãy thêm địa chỉ để thuận tiện
                            khi đặt hàng.
                        </p>

                        <button
                            type="button"
                            className="address-add-btn"
                            onClick={handleAdd}
                        >
                            <Plus size={18} />
                            Thêm địa chỉ đầu tiên
                        </button>
                    </div>
                ) : (
                    <div className="addresses-list">
                        {addresses.map((address) => (
                            <article
                                key={address.AddressID}
                                className={`address-card ${
                                    address.IsDefault
                                        ? "address-card-default"
                                        : ""
                                }`}
                            >
                                <div className="address-card-header">
                                    <div className="address-recipient">
                                        <h3>
                                            {address.RecipientName}
                                        </h3>

                                        {address.IsDefault && (
                                            <span className="address-default-badge">
                                                Mặc định
                                            </span>
                                        )}
                                    </div>

                                    <div className="address-actions">
                                        <button
                                            type="button"
                                            title="Chỉnh sửa"
                                            aria-label="Chỉnh sửa địa chỉ"
                                            onClick={() =>
                                                handleEdit(address)
                                            }
                                            disabled={processing}
                                        >
                                            <Pencil size={18} />
                                        </button>

                                        <button
                                            type="button"
                                            className="address-delete-btn"
                                            title="Xóa địa chỉ"
                                            aria-label="Xóa địa chỉ"
                                            onClick={() =>
                                                handleDelete(
                                                    address.AddressID
                                                )
                                            }
                                            disabled={processing}
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>

                                <div className="address-info">
                                    <p>
                                        <Phone size={17} />
                                        {address.Phone}
                                    </p>

                                    <p>
                                        <MapPin size={17} />
                                        {formatAddress(address)}
                                    </p>
                                </div>

                                {!address.IsDefault && (
                                    <button
                                        type="button"
                                        className="address-default-btn"
                                        onClick={() =>
                                            handleSetDefault(
                                                address.AddressID
                                            )
                                        }
                                        disabled={processing}
                                    >
                                        Thiết lập mặc định
                                    </button>
                                )}
                            </article>
                        ))}
                    </div>
                )}

                {showForm && (
                    <AddressForm
                        key={editingAddress?.AddressID || "new"}
                        address={editingAddress}
                        onSubmit={handleSaveAddress}
                        onCancel={handleCloseForm}
                        saving={processing}
                    />
                )}

            </div>
        </main>
    );
}

export default Addresses;
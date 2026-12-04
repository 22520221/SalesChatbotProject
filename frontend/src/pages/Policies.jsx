
import { useEffect, useState } from "react";

import {
    ShieldCheck,
    Truck,
    CreditCard,
    RefreshCw,
    FileText,
    CalendarDays,
    AlertCircle
} from "lucide-react";

import { getPublicPolicies } from "../services/policyService";

import "./Policies.css";

const policyTypes = {
    SHIPPING: {
        label: "Vận chuyển",
        icon: Truck
    },
    PAYMENT: {
        label: "Thanh toán",
        icon: CreditCard
    },
    RETURN: {
        label: "Đổi trả",
        icon: RefreshCw
    },
    WARRANTY: {
        label: "Bảo hành",
        icon: ShieldCheck
    }
};

function Policies() {
    const [policies, setPolicies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        let active = true;

        const fetchPolicies = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await getPublicPolicies();

                if (!active) return;

                if (response.success &&
                    Array.isArray(response.data)) {
                    setPolicies(response.data);
                } else {
                    setError(
                        response.message ||
                        "Không thể tải danh sách chính sách!"
                    );
                }

            } catch (error) {
                if (!active) return;

                console.error("Fetch policies error:", error);

                setError(
                    error.response?.data?.message ||
                    "Không thể kết nối đến máy chủ!"
                );

            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchPolicies();

        return () => {
            active = false;
        };

    }, [retryCount]);

    const formatDate = (date) => {
        if (!date) return "Chưa cập nhật";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Chưa cập nhật";
        }

        return parsedDate.toLocaleDateString("vi-VN");
    };

    return (
        <main className="policies-page">

            {/* Page heading */}
            <section className="policies-hero">
                <div className="policies-hero-icon">
                    <ShieldCheck size={36} />
                </div>

                <h1>Chính sách cửa hàng</h1>

                <p>
                    Thông tin về các chính sách mua sắm
                    tại SalesChatbot
                </p>
            </section>

            <div className="policies-container">

                {/* Loading state */}
                {loading ? (
                    <div className="policies-status">
                        <p>Đang tải chính sách cửa hàng...</p>
                    </div>

                ) : error ? (

                    /* Error state */
                    <div className="policies-status policies-error">
                        <AlertCircle size={32} />

                        <p>{error}</p>

                        <button
                            type="button"
                            className="policies-retry-button"
                            onClick={() =>
                                setRetryCount((count) => count + 1)
                            }
                        >
                            Thử lại
                        </button>
                    </div>

                ) : policies.length === 0 ? (

                    /* Empty state */
                    <div className="policies-status">
                        <FileText size={40} />

                        <h3>Chưa có chính sách</h3>

                        <p>
                            Chính sách cửa hàng sẽ được
                            cập nhật trong thời gian tới.
                        </p>
                    </div>

                ) : (

                    /* Policies list */
                    <div className="policies-list">

                        {policies.map((policy) => {
                            const typeInfo =
                                policyTypes[policy.PolicyType];

                            const PolicyIcon =
                                typeInfo?.icon || FileText;

                            return (
                                <article
                                    className="policy-card"
                                    key={policy.PolicyID}
                                >
                                    <div className="policy-card-header">

                                        <div className="policy-card-icon">
                                            <PolicyIcon size={26} />
                                        </div>

                                        <div className="policy-card-heading">
                                            <h2>{policy.Title}</h2>

                                            <span className="policy-type">
                                                {typeInfo?.label ||
                                                    policy.PolicyType}
                                            </span>
                                        </div>

                                    </div>

                                    <div className="policy-card-content">
                                        {policy.Content}
                                    </div>

                                    <div className="policy-card-footer">
                                        <CalendarDays size={16} />

                                        <span>
                                            Cập nhật:{" "}
                                            {formatDate(policy.UpdatedAt)}
                                        </span>
                                    </div>

                                </article>
                            );
                        })}

                    </div>
                )}

            </div>
        </main>
    );
}

export default Policies;

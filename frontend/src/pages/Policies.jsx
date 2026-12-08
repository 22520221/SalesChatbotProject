import { useEffect, useState } from "react";
import { ShieldCheck, Truck, RefreshCw, CreditCard } from "lucide-react";
import { getPolicies } from "../services/policyService";
import "./Policies.css";

const DEFAULT_POLICIES = [
    {
        PolicyID: "default-shipping",
        PolicyType: "SHIPPING",
        Title: "Chính sách giao hàng",
        Content:
            "Calm & Focus giao hàng toàn quốc trong vòng 2 - 4 ngày làm việc. Phí vận chuyển đồng giá 25.000đ, miễn phí giao hàng cho đơn từ 300.000đ trở lên."
    },
    {
        PolicyID: "default-return",
        PolicyType: "RETURN",
        Title: "Chính sách đổi trả",
        Content:
            "Hỗ trợ đổi trả miễn phí trong vòng 7 ngày kể từ khi nhận hàng nếu sản phẩm bị lỗi in ấn, thiếu số lượng hoặc hư hỏng trong quá trình vận chuyển (vui lòng quay video mở hộp)."
    },
    {
        PolicyID: "default-payment",
        PolicyType: "PAYMENT",
        Title: "Chính sách thanh toán",
        Content:
            "Khách hàng có thể lựa chọn thanh toán tiền mặt khi nhận hàng (COD) hoặc chuyển khoản ngân hàng."
    },
    {
        PolicyID: "default-support",
        PolicyType: "WARRANTY",
        Title: "Chính sách hỗ trợ khách hàng",
        Content:
            "Khách hàng được kiểm tra ngoại quan sản phẩm trước khi thanh toán. Đội ngũ Calm & Focus và trợ lý AI luôn sẵn sàng hỗ trợ bạn mỗi ngày."
    }
];

const getPolicyIcon = (policyType = "") => {
    const type = policyType.toUpperCase();
    if (type.includes("SHIP")) return Truck;
    if (type.includes("RETURN")) return RefreshCw;
    if (type.includes("PAY")) return CreditCard;
    return ShieldCheck;
};

function Policies() {
    const [policies, setPolicies] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getPolicies()
            .then((data) => {
                setPolicies(data.length > 0 ? data : DEFAULT_POLICIES);
            })
            .catch(() => {
                setPolicies(DEFAULT_POLICIES);
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    return (
        <main className="policies-page">
            <div className="policies-heading">
                <h1>Chính sách bán hàng Calm &amp; Focus</h1>
                <p>Thông tin giao hàng, đổi trả và thanh toán dành cho khách hàng</p>
            </div>

            {loading ? (
                <div className="policies-loading">Đang tải chính sách...</div>
            ) : (
                <section className="policies-grid">
                    {policies.map((policy) => {
                        const Icon = getPolicyIcon(policy.PolicyType);
                        return (
                            <article className="policy-card" key={policy.PolicyID}>
                                <div className="policy-icon">
                                    <Icon size={24} />
                                </div>
                                <h2>{policy.Title}</h2>
                                <p>{policy.Content}</p>
                            </article>
                        );
                    })}
                </section>
            )}
        </main>
    );
}

export default Policies;

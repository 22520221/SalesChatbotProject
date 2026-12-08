
import { Mail, Phone, MapPin } from "lucide-react";
import "./Footer.css";

function Footer() {
    return (
        <footer className="footer">
            <div className="footer-container">

                <div className="footer-column">
                    <img
                        src="/logo.jpg"
                        alt="Calm & Focus"
                        style={{ height: "52px", width: "auto", borderRadius: "8px", marginBottom: "10px", background: "#fff", padding: "4px" }}
                    />
                    <h3>Calm &amp; Focus</h3>
                    <p>
                        Cửa hàng trực tuyến chuyên các sản phẩm hỗ trợ tập trung,
                        sắp xếp công việc và đồng hành cùng người có ADHD mỗi ngày.
                    </p>
                </div>

                <div className="footer-column">
                    <h3>Liên kết</h3>
                    <a href="/">Trang chủ</a>
                    <a href="/products">Sản phẩm</a>
                    <a href="/policies">Chính sách</a>
                </div>

                <div className="footer-column">
                    <h3>Chính sách</h3>
                    <a href="/policies">Chính sách giao hàng</a>
                    <a href="/policies">Chính sách đổi trả</a>
                    <a href="/policies">Chính sách thanh toán</a>
                </div>

                <div className="footer-column">
                    <h3>Thông tin liên hệ</h3>
                    <p><Phone size={16} /> 0123 456 789</p>
                    <p><Mail size={16} /> support@calmandfocus.com</p>
                    <p><MapPin size={16} /> Việt Nam</p>
                    <p>Calm &amp; Focus</p>
                </div>

            </div>

            <div className="footer-bottom">
                © 2026 Calm &amp; Focus. All rights reserved.
            </div>
        </footer>
    );
}

export default Footer;


import { Mail, Phone, MapPin } from "lucide-react";
import "./Footer.css";

function Footer() {
    return (
        <footer className="footer">
            <div className="footer-container">

                <div className="footer-column">
                    <h3>SalesChatbot</h3>
                    <p>
                        Website mua sắm trực tuyến với nhiều sản phẩm
                        công nghệ chất lượng và giá cả hợp lý.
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
                    <p><Mail size={16} /> support@saleschatbot.com</p>
                    <p><MapPin size={16} /> Việt Nam</p>
                    <p>SalesChatbot</p>
                </div>

            </div>

            <div className="footer-bottom">
                © 2026 SalesChatbot. All rights reserved.
            </div>
        </footer>
    );
}

export default Footer;

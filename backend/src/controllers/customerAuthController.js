const customerAuthService = require("../services/customerAuthService");

// Đăng ký tài khoản khách hàng
const register = async (req, res) => {
    try {
        const { fullName, email, password, phone } = req.body;

        // Validate FullName
        if (
            !fullName ||
            typeof fullName !== "string" ||
            !fullName.trim() ||
            fullName.trim().length > 150
        ) {
            return res.status(400).json({
                success: false,
                message: "Họ tên không được để trống và tối đa 150 ký tự!"
            });
        }

        // Validate Email
        if (
            !email ||
            typeof email !== "string" ||
            !email.trim() ||
            email.trim().length > 150 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Email không hợp lệ hoặc vượt quá 150 ký tự!"
            });
        }

        // Validate Password
        if (
            typeof password !== "string" ||
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                success: false,
                message: "Mật khẩu phải có ít nhất 8 ký tự và tối đa 72 byte!"
            });
        }

        // Validate Phone (không bắt buộc)
        if (
            phone !== undefined &&
            phone !== null &&
            (
                typeof phone !== "string" ||
                phone.trim().length > 20
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Số điện thoại tối đa 20 ký tự!"
            });
        }

        const customer = await customerAuthService.register(
            fullName.trim(),
            email.trim().toLowerCase(),
            password,
            phone ? phone.trim() : null
        );

        return res.status(201).json({
            success: true,
            message: "Đăng ký tài khoản thành công!",
            data: customer
        });

    } catch (error) {
        if (error.message === "EMAIL_ALREADY_EXISTS") {
            return res.status(409).json({
                success: false,
                message: "Email đã được sử dụng!"
            });
        }

        console.error("Customer register error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi đăng ký tài khoản!"
        });
    }
};

// Đăng nhập khách hàng
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate Email
        if (
            !email ||
            typeof email !== "string" ||
            !email.trim() ||
            email.trim().length > 150
        ) {
            return res.status(400).json({
                success: false,
                message: "Email không được để trống và tối đa 150 ký tự!"
            });
        }

        // Validate Password
        if (
            typeof password !== "string" ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Mật khẩu không được để trống!"
            });
        }

        const result = await customerAuthService.login(
            email.trim().toLowerCase(),
            password
        );

        return res.status(200).json({
            success: true,
            message: "Đăng nhập thành công!",
            data: result
        });

    } catch (error) {
        if (error.message === "INVALID_CREDENTIALS") {
            return res.status(401).json({
                success: false,
                message: "Email hoặc mật khẩu không đúng!"
            });
        }

        if (error.message === "PASSWORD_NOT_SET") {
            return res.status(403).json({
                success: false,
                message: "Tài khoản chưa thiết lập mật khẩu. Vui lòng đăng ký tài khoản mới bằng email khác!"
            });
        }

        if (error.message === "JWT_SECRET_MISSING") {
            return res.status(500).json({
                success: false,
                message: "Chưa cấu hình JWT_SECRET!"
            });
        }

        console.error("Customer login error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi đăng nhập!"
        });
    }
};

// GET: Lấy thông tin khách hàng đang đăng nhập
const getMe = async (req, res) => {
    try {
        const customerId = req.customer.customerId;

        const customer = await customerAuthService.getCustomerById(
            customerId
        );

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy khách hàng!"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Lấy thông tin khách hàng thành công!",
            data: customer
        });

    } catch (error) {
        console.error("Get customer profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi lấy thông tin khách hàng!"
        });
    }
};

// Cập nhật thông tin cá nhân khách hàng
const updateMe = async (req, res) => {
    try {
        // Lấy CustomerID từ JWT
        const customerId = req.customer.customerId;

        const { fullName, email, phone } = req.body;

        // Kiểm tra họ và tên
        if (
            typeof fullName !== "string" ||
            !fullName.trim() ||
            fullName.trim().length > 150
        ) {
            return res.status(400).json({
                success: false,
                message: "Họ và tên không được để trống và tối đa 150 ký tự!"
            });
        }

        // Kiểm tra Email
        if (
            typeof email !== "string" ||
            !email.trim() ||
            email.trim().length > 150 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Email không hợp lệ hoặc vượt quá 150 ký tự!"
            });
        }

        // Kiểm tra số điện thoại
        if (
            phone !== undefined &&
            phone !== null &&
            (
                typeof phone !== "string" ||
                phone.trim().length > 20
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Số điện thoại không hợp lệ hoặc vượt quá 20 ký tự!"
            });
        }

        // Chuẩn hóa dữ liệu
        const normalizedFullName = fullName.trim();

        const normalizedEmail = email.trim().toLowerCase();

        const normalizedPhone = phone?.trim() || null;

        // Gọi Service cập nhật thông tin
        const customer =
            await customerAuthService.updateCustomerProfile(
                customerId,
                normalizedFullName,
                normalizedEmail,
                normalizedPhone
            );

        // Kiểm tra khách hàng tồn tại
        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy khách hàng!"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Cập nhật thông tin cá nhân thành công!",
            data: customer
        });

    } catch (error) {

        // Email đã tồn tại
        if (error.message === "EMAIL_ALREADY_EXISTS") {
            return res.status(409).json({
                success: false,
                message: "Email đã được sử dụng bởi tài khoản khác!"
            });
        }

        // Số điện thoại đã tồn tại
        if (error.message === "PHONE_ALREADY_EXISTS") {
            return res.status(409).json({
                success: false,
                message: "Số điện thoại đã được sử dụng bởi tài khoản khác!"
            });
        }

        // Xử lý lỗi UNIQUE của SQL Server
        if (error.number === 2601 || error.number === 2627) {
            return res.status(409).json({
                success: false,
                message: "Email hoặc số điện thoại đã tồn tại!"
            });
        }

        console.error("Update customer profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi cập nhật thông tin cá nhân!"
        });
    }
};

module.exports = {
    register,
    login,
    getMe,
    updateMe
};


const { sql, connectDB } = require("../config/database");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Đăng ký tài khoản khách hàng
const register = async (fullName, email, password, phone) => {
    const pool = await connectDB();

    // Kiểm tra Email đã tồn tại
    const existingCustomer = await pool.request()
        .input("Email", sql.NVarChar(150), email)
        .query(`
            SELECT CustomerID
            FROM dbo.Customers
            WHERE Email = @Email
        `);

    if (existingCustomer.recordset.length > 0) {
        throw new Error("EMAIL_ALREADY_EXISTS");
    }

    // Mã hóa mật khẩu
    const passwordHash = await bcrypt.hash(password, 10);

    const result = await pool.request()
        .input("FullName", sql.NVarChar(150), fullName)
        .input("Email", sql.NVarChar(150), email)
        .input("Phone", sql.NVarChar(20), phone || null)
        .input("PasswordHash", sql.NVarChar(255), passwordHash)
        .query(`
            INSERT INTO dbo.Customers (
                FullName,
                Email,
                Phone,
                PasswordHash
            )
            OUTPUT
                INSERTED.CustomerID,
                INSERTED.FullName,
                INSERTED.Email,
                INSERTED.Phone,
                INSERTED.CreatedAt
            VALUES (
                @FullName,
                @Email,
                @Phone,
                @PasswordHash
            )
        `);

    return result.recordset[0];
};

// Đăng nhập khách hàng
const login = async (email, password) => {
    const pool = await connectDB();

    const result = await pool.request()
        .input("Email", sql.NVarChar(150), email)
        .query(`
            SELECT
                CustomerID,
                FullName,
                Email,
                Phone,
                PasswordHash,
                CreatedAt
            FROM dbo.Customers
            WHERE Email = @Email
        `);

    if (result.recordset.length === 0) {
        throw new Error("INVALID_CREDENTIALS");
    }

    const customer = result.recordset[0];

    // Tài khoản tạo từ trước hoặc qua Messenger có thể chưa có mật khẩu
    if (!customer.PasswordHash) {
        throw new Error("PASSWORD_NOT_SET");
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        customer.PasswordHash
    );

    if (!isPasswordValid) {
        throw new Error("INVALID_CREDENTIALS");
    }

    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET_MISSING");
    }

    const token = jwt.sign(
        {
            customerId: customer.CustomerID,
            role: "customer"
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1h"
        }
    );

    return {
        customer: {
            CustomerID: customer.CustomerID,
            FullName: customer.FullName,
            Email: customer.Email,
            Phone: customer.Phone,
            CreatedAt: customer.CreatedAt
        },
        token
    };
};

// Lấy thông tin khách hàng theo ID
const getCustomerById = async (customerId) => {
    const pool = await connectDB();

    const result = await pool.request()
        .input("CustomerID", sql.Int, customerId)
        .query(`
            SELECT
                CustomerID,
                FullName,
                Email,
                Phone,
                CreatedAt
            FROM dbo.Customers
            WHERE CustomerID = @CustomerID
        `);

    return result.recordset[0] || null;
};

// Cập nhật thông tin cá nhân khách hàng
const updateCustomerProfile = async (
    customerId,
    fullName,
    email,
    phone
) => {
    const pool = await connectDB();

    // Kiểm tra Email có thuộc khách hàng khác không
    const existingEmail = await pool.request()
        .input("CustomerID", sql.Int, customerId)
        .input("Email", sql.NVarChar(150), email)
        .query(`
            SELECT CustomerID
            FROM dbo.Customers
            WHERE Email = @Email
                AND CustomerID <> @CustomerID
        `);

    if (existingEmail.recordset.length > 0) {
        throw new Error("EMAIL_ALREADY_EXISTS");
    }

    // Kiểm tra số điện thoại có thuộc khách hàng khác không
    if (phone) {
        const existingPhone = await pool.request()
            .input("CustomerID", sql.Int, customerId)
            .input("Phone", sql.NVarChar(20), phone)
            .query(`
                SELECT CustomerID
                FROM dbo.Customers
                WHERE Phone = @Phone
                    AND CustomerID <> @CustomerID
            `);

        if (existingPhone.recordset.length > 0) {
            throw new Error("PHONE_ALREADY_EXISTS");
        }
    }

    // Cập nhật thông tin khách hàng
    const result = await pool.request()
        .input("CustomerID", sql.Int, customerId)
        .input("FullName", sql.NVarChar(150), fullName)
        .input("Email", sql.NVarChar(150), email)
        .input("Phone", sql.NVarChar(20), phone || null)
        .query(`
            UPDATE dbo.Customers
            SET
                FullName = @FullName,
                Email = @Email,
                Phone = @Phone
            OUTPUT
                INSERTED.CustomerID,
                INSERTED.FullName,
                INSERTED.Email,
                INSERTED.Phone,
                INSERTED.CreatedAt
            WHERE CustomerID = @CustomerID
        `);

    return result.recordset[0] || null;
};

module.exports = {
    register,
    login,
    getCustomerById,
    updateCustomerProfile
};
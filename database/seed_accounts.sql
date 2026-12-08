USE SalesChatbotDB;
GO

-- 1. Đảm bảo bảng Customers có cột PasswordHash cho chức năng đăng ký / đăng nhập
IF COL_LENGTH('dbo.Customers', 'PasswordHash') IS NULL
BEGIN
    ALTER TABLE dbo.Customers
    ADD PasswordHash NVARCHAR(255) NULL;
END
GO

-- 2. Tạo tài khoản Admin mẫu nếu chưa tồn tại
-- Email: admin@calmandfocus.com | Mật khẩu: Admin@123
IF NOT EXISTS (SELECT 1 FROM dbo.AdminUsers WHERE Email = N'admin@calmandfocus.com')
BEGIN
    INSERT INTO dbo.AdminUsers (FullName, Email, PasswordHash, Role, IsActive)
    VALUES (
        N'Quản trị viên Calm & Focus',
        N'admin@calmandfocus.com',
        N'$2b$10$PN5.HNKUf04WWqqSu5ogj.h71HsTbzf64c7t0YH9CnPbJxBQsiVA.',
        'admin',
        1
    );
END
GO

-- 3. Tạo tài khoản Khách hàng mẫu nếu chưa tồn tại
-- Email: customer@calmandfocus.com | Mật khẩu: Customer@123
IF NOT EXISTS (SELECT 1 FROM dbo.Customers WHERE Email = N'customer@calmandfocus.com')
BEGIN
    INSERT INTO dbo.Customers (FullName, Email, Phone, PasswordHash)
    VALUES (
        N'Khách hàng mẫu',
        N'customer@calmandfocus.com',
        N'0901234567',
        N'$2b$10$XHmQuxSZLUgCwDVcyXesK.1kqFO89tS/Emij5NZk0qSWe48GHvh8K'
    );
END
GO

-- 4. Kiểm tra lại danh sách tài khoản
SELECT AdminID, FullName, Email, Role, IsActive, CreatedAt FROM dbo.AdminUsers;
SELECT CustomerID, FullName, Email, Phone, CreatedAt FROM dbo.Customers;
GO

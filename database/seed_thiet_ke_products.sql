USE SalesChatbotDB;
GO

-- Ẩn các danh mục & sản phẩm mẫu cũ để giữ toàn vẹn khóa ngoại đơn hàng (nếu có)
UPDATE dbo.Products SET IsActive = 0 WHERE ProductID <= 5;
UPDATE dbo.Categories SET IsActive = 0 WHERE CategoryID <= 4;
GO

-- Thêm các danh mục mới
IF NOT EXISTS (SELECT 1 FROM dbo.Categories WHERE CategoryName = N'Sticker')
    INSERT INTO dbo.Categories (CategoryName, Description, IsActive)
    VALUES (N'Sticker', N'Sticker trang trí và tạo động lực', 1);

IF NOT EXISTS (SELECT 1 FROM dbo.Categories WHERE CategoryName = N'Móc khóa')
    INSERT INTO dbo.Categories (CategoryName, Description, IsActive)
    VALUES (N'Móc khóa', N'Móc khóa nhắc việc tiện lợi (Bếp - Điện - Nước)', 1);

IF NOT EXISTS (SELECT 1 FROM dbo.Categories WHERE CategoryName = N'Sổ & Giấy note')
    INSERT INTO dbo.Categories (CategoryName, Description, IsActive)
    VALUES (N'Sổ & Giấy note', N'Sổ Hôm Nay và giấy note ghi chú hằng ngày', 1);

IF NOT EXISTS (SELECT 1 FROM dbo.Categories WHERE CategoryName = N'Combo')
    INSERT INTO dbo.Categories (CategoryName, Description, IsActive)
    VALUES (N'Combo', N'Bộ sản phẩm tiết kiệm', 1);
GO

DECLARE @CatSticker INT = (SELECT TOP 1 CategoryID FROM dbo.Categories WHERE CategoryName = N'Sticker');
DECLARE @CatMocKhoa INT = (SELECT TOP 1 CategoryID FROM dbo.Categories WHERE CategoryName = N'Móc khóa');
DECLARE @CatSoNote INT = (SELECT TOP 1 CategoryID FROM dbo.Categories WHERE CategoryName = N'Sổ & Giấy note');
DECLARE @CatCombo INT = (SELECT TOP 1 CategoryID FROM dbo.Categories WHERE CategoryName = N'Combo');

-- 1. Sticker 15k
IF NOT EXISTS (SELECT 1 FROM dbo.Products WHERE ProductName = N'Sticker Động Lực')
    INSERT INTO dbo.Products (CategoryID, ProductName, Description, Price, StockQuantity, ImageURL, IsActive)
    VALUES (
        @CatSticker,
        N'Sticker Động Lực',
        N'Bộ sticker động lực nhiều màu sắc với các thông điệp tích cực (Keep Moving Forward, Dream Big, You Can Do It, Believe in Yourself...), thích hợp dán sổ tay, laptop, bình nước.',
        15000, 100,
        N'http://localhost:3000/images/products/sticker-dong-luc.png',
        1
    );

-- 2a. Móc khóa lẻ 19k
IF NOT EXISTS (SELECT 1 FROM dbo.Products WHERE ProductName = N'Móc Khóa Nhắc Việc (Lẻ 1 chiếc)')
    INSERT INTO dbo.Products (CategoryID, ProductName, Description, Price, StockQuantity, ImageURL, IsActive)
    VALUES (
        @CatMocKhoa,
        N'Móc Khóa Nhắc Việc (Lẻ 1 chiếc)',
        N'Móc khóa nhắc việc "Làm xong mới lấy" gồm 3 mẫu lựa chọn: BẾP, ĐIỆN, NƯỚC. Thiết kế nhỏ gọn, treo cùng chìa khóa hoặc tay nắm cửa giúp nhắc kiểm tra an toàn trước khi ra ngoài.',
        19000, 100,
        N'http://localhost:3000/images/products/moc-khoa-nhac-viec-demo.png',
        1
    );

-- 2b. Bộ 3 móc khóa 49k
IF NOT EXISTS (SELECT 1 FROM dbo.Products WHERE ProductName = N'Bộ 3 Móc Khóa Nhắc Việc (Bếp - Điện - Nước)')
    INSERT INTO dbo.Products (CategoryID, ProductName, Description, Price, StockQuantity, ImageURL, IsActive)
    VALUES (
        @CatMocKhoa,
        N'Bộ 3 Móc Khóa Nhắc Việc (Bếp - Điện - Nước)',
        N'Trọn bộ 3 móc khóa nhắc việc BẾP - ĐIỆN - NƯỚC "Làm xong mới lấy" giúp bạn luôn nhớ kiểm tra tắt bếp, tắt điện, khóa nước trước khi ra khỏi nhà. Tiết kiệm 8.000đ so với mua lẻ.',
        49000, 100,
        N'http://localhost:3000/images/products/moc-khoa-nhac-viec-demo.png',
        1
    );

-- 3. Giấy note 12k
IF NOT EXISTS (SELECT 1 FROM dbo.Products WHERE ProductName = N'Giấy Note (Lẻ 1 xấp)')
    INSERT INTO dbo.Products (CategoryID, ProductName, Description, Price, StockQuantity, ImageURL, IsActive)
    VALUES (
        @CatSoNote,
        N'Giấy Note (Lẻ 1 xấp)',
        N'Giấy note kích thước vừa vặn khung "Việc cần làm" trên trang Sổ Hôm Nay, tiện lợi ghi nhanh ý tưởng và việc phát sinh trong ngày.',
        12000, 100,
        N'http://localhost:3000/images/products/giay-note-trang-ngay.png',
        1
    );

-- 4a. Sổ không giấy note 189k
IF NOT EXISTS (SELECT 1 FROM dbo.Products WHERE ProductName = N'Sổ Hôm Nay (Không kèm giấy note)')
    INSERT INTO dbo.Products (CategoryID, ProductName, Description, Price, StockQuantity, ImageURL, IsActive)
    VALUES (
        @CatSoNote,
        N'Sổ Hôm Nay (Không kèm giấy note)',
        N'Sổ Hôm Nay - "Một việc trước, còn lại để sau" (50 tờ), thiết kế khoa học giúp chọn 1 việc quan trọng nhất mỗi ngày và sắp xếp thứ tự ưu tiên theo 5 ô màu. Phiên bản tiêu chuẩn không kèm giấy note.',
        189000, 100,
        N'http://localhost:3000/images/products/so-hom-nay-bia.png',
        1
    );

-- 4b. Sổ kèm giấy note 199k
IF NOT EXISTS (SELECT 1 FROM dbo.Products WHERE ProductName = N'Sổ Hôm Nay (Kèm giấy note)')
    INSERT INTO dbo.Products (CategoryID, ProductName, Description, Price, StockQuantity, ImageURL, IsActive)
    VALUES (
        @CatSoNote,
        N'Sổ Hôm Nay (Kèm giấy note)',
        N'Sổ Hôm Nay - "Một việc trước, còn lại để sau" (50 tờ) kèm sẵn 1 xấp giấy note vừa khung "Việc cần làm", giúp bạn ghi chú linh hoạt mọi ý tưởng trong ngày.',
        199000, 100,
        N'http://localhost:3000/images/products/so-hom-nay-bia.png',
        1
    );

-- 5. Combo 239k
IF NOT EXISTS (SELECT 1 FROM dbo.Products WHERE ProductName = N'Combo Sổ Hôm Nay + Giấy Note + 3 Móc Khóa + Sticker')
    INSERT INTO dbo.Products (CategoryID, ProductName, Description, Price, StockQuantity, ImageURL, IsActive)
    VALUES (
        @CatCombo,
        N'Combo Sổ Hôm Nay + Giấy Note + 3 Móc Khóa + Sticker',
        N'Combo trọn bộ năng suất gồm: 1 Sổ Hôm Nay (50 tờ) + 1 xấp Giấy Note + Bộ 3 Móc Khóa Nhắc Việc (Bếp, Điện, Nước) + 1 bộ Sticker Động Lực. Giá ưu đãi chỉ 239.000đ.',
        239000, 100,
        N'http://localhost:3000/images/products/so-hom-nay-bia.png',
        1
    );
GO

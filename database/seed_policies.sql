USE SalesChatbotDB;
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Policies WHERE PolicyType = 'SHIPPING')
    INSERT INTO dbo.Policies (PolicyType, Title, Content, IsActive)
    VALUES (
        'SHIPPING',
        N'Chính sách giao hàng',
        N'Calm & Focus giao hàng toàn quốc trong vòng 2 - 4 ngày làm việc. Phí vận chuyển đồng giá 25.000đ, miễn phí giao hàng cho đơn từ 300.000đ trở lên.',
        1
    );

IF NOT EXISTS (SELECT 1 FROM dbo.Policies WHERE PolicyType = 'RETURN')
    INSERT INTO dbo.Policies (PolicyType, Title, Content, IsActive)
    VALUES (
        'RETURN',
        N'Chính sách đổi trả',
        N'Hỗ trợ đổi trả miễn phí trong vòng 7 ngày kể từ khi nhận hàng nếu sản phẩm bị lỗi in ấn, thiếu số lượng hoặc hư hỏng trong quá trình vận chuyển (vui lòng giữ nguyên bao bì và quay video mở hộp).',
        1
    );

IF NOT EXISTS (SELECT 1 FROM dbo.Policies WHERE PolicyType = 'PAYMENT')
    INSERT INTO dbo.Policies (PolicyType, Title, Content, IsActive)
    VALUES (
        'PAYMENT',
        N'Chính sách thanh toán',
        N'Khách hàng có thể lựa chọn thanh toán tiền mặt khi nhận hàng (COD) hoặc chuyển khoản ngân hàng. Mọi giao dịch đều được xác nhận minh bạch qua đơn hàng.',
        1
    );

IF NOT EXISTS (SELECT 1 FROM dbo.Policies WHERE PolicyType = 'WARRANTY')
    INSERT INTO dbo.Policies (PolicyType, Title, Content, IsActive)
    VALUES (
        'WARRANTY',
        N'Chính sách hỗ trợ khách hàng',
        N'Khách hàng được kiểm tra ngoại quan sản phẩm trước khi thanh toán. Đội ngũ Calm & Focus và trợ lý AI luôn sẵn sàng tư vấn cách sử dụng sổ, giấy note và móc khóa nhắc việc hiệu quả.',
        1
    );
GO

USE SalesChatbotDB;
GO

-- 1. Thêm cột StockDeducted vào bảng Orders nếu chưa có (cần cho checkoutService)
IF COL_LENGTH('dbo.Orders', 'StockDeducted') IS NULL
BEGIN
    ALTER TABLE dbo.Orders
    ADD StockDeducted BIT NOT NULL CONSTRAINT DF_Orders_StockDeducted DEFAULT (0);
END
GO

-- 2. Đảm bảo cột Subtotal trong OrderItems là cột tính toán (UnitPrice * Quantity)
IF COLUMNPROPERTY(OBJECT_ID('dbo.OrderItems'), 'Subtotal', 'IsComputed') = 0
BEGIN
    ALTER TABLE dbo.OrderItems DROP COLUMN Subtotal;
    ALTER TABLE dbo.OrderItems ADD Subtotal AS ([UnitPrice] * [Quantity]);
END
GO

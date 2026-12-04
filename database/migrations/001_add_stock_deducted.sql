-- Migration: 001_add_stock_deducted
-- Description: Add stock deduction tracking to Orders
-- Date: 2026-12-04

USE SalesChatbotDB;
GO

IF COL_LENGTH('dbo.Orders', 'StockDeducted') IS NULL
BEGIN
    ALTER TABLE dbo.Orders
    ADD StockDeducted BIT NOT NULL
        CONSTRAINT DF_Orders_StockDeducted DEFAULT (0);

    PRINT 'StockDeducted column added successfully.';
END
ELSE
BEGIN
    PRINT 'StockDeducted column already exists.';
END;
GO
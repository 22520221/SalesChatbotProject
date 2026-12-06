-- Schema exported from local SalesChatbotDB (tables & constraints only, no data)
IF DB_ID('SalesChatbotDB') IS NULL
BEGIN
    CREATE DATABASE SalesChatbotDB;
END
GO

USE SalesChatbotDB;
GO

IF OBJECT_ID('[dbo].[Customers]', 'U') IS NULL
BEGIN
CREATE TABLE [dbo].[Customers] (
    [CustomerID] INT IDENTITY(1,1) NOT NULL,
    [FullName] NVARCHAR(150) NOT NULL,
    [Email] NVARCHAR(150) NULL,
    [Phone] NVARCHAR(20) NULL,
    [PasswordHash] NVARCHAR(255) NULL,
    [MessengerPSID] NVARCHAR(100) NULL,
    [CreatedAt] DATETIME2(7) NOT NULL DEFAULT (sysdatetime()),
    CONSTRAINT [PK__Customer__A4AE64B86B9D099D] PRIMARY KEY ([CustomerID])
);
END
GO

IF OBJECT_ID('[dbo].[Addresses]', 'U') IS NULL
BEGIN
CREATE TABLE [dbo].[Addresses] (
    [AddressID] INT IDENTITY(1,1) NOT NULL,
    [CustomerID] INT NOT NULL,
    [RecipientName] NVARCHAR(150) NOT NULL,
    [Phone] NVARCHAR(20) NOT NULL,
    [AddressDetail] NVARCHAR(500) NOT NULL,
    [Ward] NVARCHAR(100) NULL,
    [District] NVARCHAR(100) NULL,
    [Province] NVARCHAR(100) NULL,
    [IsDefault] BIT NOT NULL DEFAULT ((0)),
    CONSTRAINT [PK__Addresse__091C2A1BC8A6CACA] PRIMARY KEY ([AddressID]),
    CONSTRAINT [FK_Addresses_Customers] FOREIGN KEY ([CustomerID]) REFERENCES [dbo].[Customers] ([CustomerID])
);
END
GO

IF OBJECT_ID('[dbo].[AdminUsers]', 'U') IS NULL
BEGIN
CREATE TABLE [dbo].[AdminUsers] (
    [AdminID] INT IDENTITY(1,1) NOT NULL,
    [FullName] NVARCHAR(150) NOT NULL,
    [Email] NVARCHAR(150) NOT NULL,
    [PasswordHash] NVARCHAR(255) NOT NULL,
    [Role] VARCHAR(30) NOT NULL DEFAULT ('admin'),
    [IsActive] BIT NOT NULL DEFAULT ((1)),
    [CreatedAt] DATETIME2(7) NOT NULL DEFAULT (sysdatetime()),
    CONSTRAINT [PK__AdminUse__719FE4E802F4D4D2] PRIMARY KEY ([AdminID]),
    CONSTRAINT [UQ_AdminUsers_Email] UNIQUE ([Email])
);
END
GO

IF OBJECT_ID('[dbo].[Categories]', 'U') IS NULL
BEGIN
CREATE TABLE [dbo].[Categories] (
    [CategoryID] INT IDENTITY(1,1) NOT NULL,
    [CategoryName] NVARCHAR(150) NOT NULL,
    [Description] NVARCHAR(MAX) NULL,
    [IsActive] BIT NOT NULL DEFAULT ((1)),
    [CreatedAt] DATETIME2(7) NOT NULL DEFAULT (sysdatetime()),
    CONSTRAINT [PK__Categori__19093A2B308005C1] PRIMARY KEY ([CategoryID]),
    CONSTRAINT [UQ_Categories_CategoryName] UNIQUE ([CategoryName])
);
END
GO

IF OBJECT_ID('[dbo].[MessengerConversations]', 'U') IS NULL
BEGIN
CREATE TABLE [dbo].[MessengerConversations] (
    [ConversationID] INT IDENTITY(1,1) NOT NULL,
    [CustomerID] INT NULL,
    [MessengerPSID] NVARCHAR(100) NULL,
    [SessionID] NVARCHAR(100) NULL,
    [Channel] VARCHAR(20) NOT NULL DEFAULT ('MESSENGER'),
    [Status] VARCHAR(20) NOT NULL DEFAULT ('OPEN'),
    [LastMessageAt] DATETIME2(7) NOT NULL DEFAULT (sysdatetime()),
    [CreatedAt] DATETIME2(7) NOT NULL DEFAULT (sysdatetime()),
    CONSTRAINT [PK__Messenge__C050D897A0040FF0] PRIMARY KEY ([ConversationID]),
    CONSTRAINT [FK_MessengerConversations_Customers] FOREIGN KEY ([CustomerID]) REFERENCES [dbo].[Customers] ([CustomerID]) ON DELETE SET NULL
);
END
GO

IF OBJECT_ID('[dbo].[MessengerMessages]', 'U') IS NULL
BEGIN
CREATE TABLE [dbo].[MessengerMessages] (
    [MessageID] INT IDENTITY(1,1) NOT NULL,
    [ConversationID] INT NOT NULL,
    [SenderType] VARCHAR(20) NOT NULL,
    [MessageText] NVARCHAR(MAX) NOT NULL,
    [Intent] VARCHAR(50) NULL,
    [Payload] NVARCHAR(MAX) NULL,
    [CreatedAt] DATETIME2(7) NOT NULL DEFAULT (sysdatetime()),
    CONSTRAINT [PK__Messenge__C87C037C70BEFC98] PRIMARY KEY ([MessageID]),
    CONSTRAINT [FK_MessengerMessages_Conversations] FOREIGN KEY ([ConversationID]) REFERENCES [dbo].[MessengerConversations] ([ConversationID]) ON DELETE CASCADE
);
END
GO

IF OBJECT_ID('[dbo].[Orders]', 'U') IS NULL
BEGIN
CREATE TABLE [dbo].[Orders] (
    [OrderID] INT IDENTITY(1,1) NOT NULL,
    [OrderCode] VARCHAR(30) NOT NULL,
    [CustomerID] INT NOT NULL,
    [AddressID] INT NULL,
    [RecipientName] NVARCHAR(150) NOT NULL,
    [RecipientPhone] NVARCHAR(20) NOT NULL,
    [ShippingAddress] NVARCHAR(700) NOT NULL,
    [TotalAmount] DECIMAL(18, 2) NOT NULL DEFAULT ((0)),
    [OrderSource] VARCHAR(20) NOT NULL DEFAULT ('WEBSITE'),
    [PaymentMethod] VARCHAR(30) NOT NULL DEFAULT ('COD'),
    [OrderStatus] VARCHAR(30) NOT NULL DEFAULT ('PENDING'),
    [PaymentStatus] VARCHAR(30) NOT NULL DEFAULT ('UNPAID'),
    [Note] NVARCHAR(500) NULL,
    [StockDeducted] BIT NOT NULL DEFAULT ((0)),
    [OrderDate] DATETIME2(7) NOT NULL DEFAULT (sysdatetime()),
    CONSTRAINT [PK__Orders__C3905BAFF12BC0C3] PRIMARY KEY ([OrderID]),
    CONSTRAINT [UQ_Orders_OrderCode] UNIQUE ([OrderCode]),
    CONSTRAINT [FK_Orders_Addresses] FOREIGN KEY ([AddressID]) REFERENCES [dbo].[Addresses] ([AddressID]),
    CONSTRAINT [FK_Orders_Customers] FOREIGN KEY ([CustomerID]) REFERENCES [dbo].[Customers] ([CustomerID])
);
END
GO

IF OBJECT_ID('[dbo].[Products]', 'U') IS NULL
BEGIN
CREATE TABLE [dbo].[Products] (
    [ProductID] INT IDENTITY(1,1) NOT NULL,
    [CategoryID] INT NOT NULL,
    [ProductName] NVARCHAR(200) NOT NULL,
    [Description] NVARCHAR(MAX) NULL,
    [Price] DECIMAL(18, 2) NOT NULL,
    [StockQuantity] INT NOT NULL DEFAULT ((0)),
    [ImageURL] NVARCHAR(500) NULL,
    [IsActive] BIT NOT NULL DEFAULT ((1)),
    [CreatedAt] DATETIME2(7) NOT NULL DEFAULT (sysdatetime()),
    [UpdatedAt] DATETIME2(7) NOT NULL DEFAULT (sysdatetime()),
    CONSTRAINT [PK__Products__B40CC6ED716B6FCA] PRIMARY KEY ([ProductID]),
    CONSTRAINT [FK_Products_Categories] FOREIGN KEY ([CategoryID]) REFERENCES [dbo].[Categories] ([CategoryID])
);
END
GO

IF OBJECT_ID('[dbo].[OrderItems]', 'U') IS NULL
BEGIN
CREATE TABLE [dbo].[OrderItems] (
    [OrderItemID] INT IDENTITY(1,1) NOT NULL,
    [OrderID] INT NOT NULL,
    [ProductID] INT NOT NULL,
    [ProductName] NVARCHAR(200) NOT NULL,
    [UnitPrice] DECIMAL(18, 2) NOT NULL,
    [Quantity] INT NOT NULL,
    [Subtotal] AS ([UnitPrice] * [Quantity]),
    CONSTRAINT [PK__OrderIte__57ED06A1CB0D7DBC] PRIMARY KEY ([OrderItemID]),
    CONSTRAINT [FK_OrderItems_Orders] FOREIGN KEY ([OrderID]) REFERENCES [dbo].[Orders] ([OrderID]) ON DELETE CASCADE,
    CONSTRAINT [FK_OrderItems_Products] FOREIGN KEY ([ProductID]) REFERENCES [dbo].[Products] ([ProductID])
);
END
GO

IF OBJECT_ID('[dbo].[Payments]', 'U') IS NULL
BEGIN
CREATE TABLE [dbo].[Payments] (
    [PaymentID] INT IDENTITY(1,1) NOT NULL,
    [OrderID] INT NOT NULL,
    [PaymentCode] VARCHAR(100) NULL,
    [PaymentMethod] VARCHAR(30) NOT NULL,
    [Amount] DECIMAL(18, 2) NOT NULL,
    [PaymentStatus] VARCHAR(30) NOT NULL DEFAULT ('PENDING'),
    [TransactionReference] NVARCHAR(200) NULL,
    [PaidAt] DATETIME2(7) NULL,
    [CreatedAt] DATETIME2(7) NOT NULL DEFAULT (sysdatetime()),
    CONSTRAINT [PK__Payments__9B556A58B5890A73] PRIMARY KEY ([PaymentID]),
    CONSTRAINT [FK_Payments_Orders] FOREIGN KEY ([OrderID]) REFERENCES [dbo].[Orders] ([OrderID])
);
END
GO

IF OBJECT_ID('[dbo].[Policies]', 'U') IS NULL
BEGIN
CREATE TABLE [dbo].[Policies] (
    [PolicyID] INT IDENTITY(1,1) NOT NULL,
    [PolicyType] VARCHAR(50) NOT NULL,
    [Title] NVARCHAR(200) NOT NULL,
    [Content] NVARCHAR(MAX) NOT NULL,
    [IsActive] BIT NOT NULL DEFAULT ((1)),
    [UpdatedAt] DATETIME2(7) NOT NULL DEFAULT (sysdatetime()),
    CONSTRAINT [PK__Policies__2E13394428C94541] PRIMARY KEY ([PolicyID])
);
END
GO

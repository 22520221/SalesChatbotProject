USE SalesChatbotDB;
GO

-- 1. Bảng lưu thông tin phiên hội thoại (Facebook Messenger & Web Chat)
IF OBJECT_ID('dbo.MessengerConversations', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.MessengerConversations (
        ConversationID INT IDENTITY(1,1) PRIMARY KEY,
        CustomerID INT NULL,
        MessengerPSID NVARCHAR(100) NULL,
        SessionID NVARCHAR(100) NULL,
        Channel VARCHAR(20) NOT NULL DEFAULT 'MESSENGER', -- 'MESSENGER' | 'WEB'
        Status VARCHAR(20) NOT NULL DEFAULT 'OPEN',       -- 'OPEN' | 'CLOSED'
        LastMessageAt DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CONSTRAINT FK_MessengerConversations_Customers
            FOREIGN KEY (CustomerID) REFERENCES dbo.Customers(CustomerID)
            ON DELETE SET NULL
    );

    CREATE INDEX IX_MessengerConversations_PSID
        ON dbo.MessengerConversations(MessengerPSID)
        WHERE MessengerPSID IS NOT NULL;

    CREATE INDEX IX_MessengerConversations_SessionID
        ON dbo.MessengerConversations(SessionID)
        WHERE SessionID IS NOT NULL;
END
GO

-- 2. Bảng lưu lịch sử tin nhắn trong từng hội thoại
IF OBJECT_ID('dbo.MessengerMessages', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.MessengerMessages (
        MessageID INT IDENTITY(1,1) PRIMARY KEY,
        ConversationID INT NOT NULL,
        SenderType VARCHAR(20) NOT NULL, -- 'CUSTOMER' | 'BOT' | 'ADMIN'
        MessageText NVARCHAR(MAX) NOT NULL,
        Intent VARCHAR(50) NULL,
        Payload NVARCHAR(MAX) NULL,      -- JSON metadata (quickReplies, product cards...)
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        CONSTRAINT FK_MessengerMessages_Conversations
            FOREIGN KEY (ConversationID) REFERENCES dbo.MessengerConversations(ConversationID)
            ON DELETE CASCADE
    );

    CREATE INDEX IX_MessengerMessages_ConversationID_CreatedAt
        ON dbo.MessengerMessages(ConversationID, CreatedAt);
END
GO

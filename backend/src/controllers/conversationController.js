const { connectDB } = require("../config/database");

// GET: Lấy danh sách hội thoại
const getConversations = async (req, res) => {
    try {
        const pool = await connectDB();

        const result = await pool.request().query(`
            SELECT
                mc.ConversationID,
                mc.CustomerID,
                c.FullName,
                mc.PageID,
                mc.PSID,
                mc.StartedAt,
                mc.LastMessageAt,

                (
                    SELECT COUNT(*)
                    FROM dbo.MessengerMessages mm
                    WHERE mm.ConversationID = mc.ConversationID
                ) AS MessageCount,

                (
                    SELECT TOP 1 mm.MessageText
                    FROM dbo.MessengerMessages mm
                    WHERE mm.ConversationID = mc.ConversationID
                    ORDER BY mm.SentAt DESC, mm.MessageID DESC
                ) AS LastMessage

            FROM dbo.MessengerConversations mc

            LEFT JOIN dbo.Customers c
                ON mc.CustomerID = c.CustomerID

            ORDER BY
                ISNULL(mc.LastMessageAt, mc.StartedAt) DESC,
                mc.ConversationID DESC
        `);

        return res.status(200).json({
            success: true,
            message: "Lấy danh sách hội thoại thành công!",
            data: result.recordset
        });

    } catch (error) {
        console.error("Get conversations error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ khi lấy danh sách hội thoại!"
        });
    }
};

module.exports = {
    getConversations
};
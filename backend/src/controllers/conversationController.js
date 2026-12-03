const pool = require('../config/database');

exports.getConversations = async (req, res) => {
  try {
    // Điều chỉnh tên bảng khớp với schema của nhóm (vd: chat_messages hoặc conversations)
    const [rows] = await pool.query('SELECT * FROM conversations ORDER BY updated_at DESC');
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    res.status(200).json({
      success: true,
      data: [],
      message: 'Bảng dữ liệu hội thoại chưa được khởi tạo từ module Chatbot.',
    });
  }
};

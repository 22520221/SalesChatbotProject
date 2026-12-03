import React, { useEffect, useState } from 'react';
import adminApi from '../../services/adminApi';

export default function AdminConversations() {
  const [conversations, setConversations] = useState([]);
  const [note, setNote] = useState('');

  useEffect(() => {
    adminApi.get('/conversations').then((res) => {
      setConversations(res.data.data || []);
      if (res.data.message) setNote(res.data.message);
    });
  }, []);

  return (
    <div>
      <h2>Quản lý Hội thoại Khách hàng (Chatbot)</h2>
      {note && (
        <div className="admin-card" style={{ background: '#fef3c7', color: '#92400e' }}>
          {note}
        </div>
      )}
      <table className="admin-table">
        <thead>
          <tr>
            <th>ID Hội thoại</th>
            <th>Khách hàng / Sender ID</th>
            <th>Tin nhắn cuối</th>
            <th>Thời gian cập nhật</th>
          </tr>
        </thead>
        <tbody>
          {conversations.length === 0 ? (
            <tr><td colSpan="4">Chưa có lịch sử hội thoại nào được ghi nhận.</td></tr>
          ) : (
            conversations.map((conv) => (
              <tr key={conv.id}>
                <td>#{conv.id}</td>
                <td>{conv.sender_id || conv.customer_id}</td>
                <td>{conv.last_message || conv.message}</td>
                <td>{conv.updated_at ? new Date(conv.updated_at).toLocaleString('vi-VN') : '—'}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

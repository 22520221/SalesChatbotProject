import React, { useEffect, useState } from 'react';
import adminApi from '../../services/adminApi';

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);

  const fetchPayments = async () => {
    const res = await adminApi.get('/payments');
    setPayments(res.data.data || res.data || []);
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    await adminApi.put(`/payments/${id}`, { status });
    fetchPayments();
  };

  return (
    <div>
      <h2>Quản lý Thanh toán</h2>
      <table className="admin-table">
        <thead>
          <tr>
            <th>Mã GD</th>
            <th>Mã Đơn hàng</th>
            <th>Phương thức</th>
            <th>Số tiền</th>
            <th>Trạng thái</th>
            <th>Ngày giao dịch</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((pay) => (
            <tr key={pay.id}>
              <td>#{pay.id}</td>
              <td>ĐH #{pay.order_id}</td>
              <td>{pay.payment_method || pay.method}</td>
              <td>{Number(pay.amount).toLocaleString('vi-VN')} đ</td>
              <td>
                <select
                  value={pay.status}
                  onChange={(e) => handleUpdateStatus(pay.id, e.target.value)}
                  style={{ padding: '4px 8px', borderRadius: '4px' }}
                >
                  <option value="pending">Chờ thanh toán (pending)</option>
                  <option value="completed">Đã thanh toán (completed)</option>
                  <option value="failed">Thất bại / Hoàn tiền (failed)</option>
                </select>
              </td>
              <td>{pay.created_at ? new Date(pay.created_at).toLocaleString('vi-VN') : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

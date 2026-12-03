import React, { useEffect, useState } from 'react';
import adminApi from '../../services/adminApi';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [keyword, setKeyword] = useState('');

  const fetchCustomers = async () => {
    const res = await adminApi.get('/customers');
    setCustomers(res.data.data || res.data || []);
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Xóa khách hàng này khỏi hệ thống?')) {
      await adminApi.delete(`/customers/${id}`);
      fetchCustomers();
    }
  };

  const filtered = customers.filter(
    (c) =>
      (c.full_name || c.name || '').toLowerCase().includes(keyword.toLowerCase()) ||
      (c.email || '').toLowerCase().includes(keyword.toLowerCase()) ||
      (c.phone || '').includes(keyword)
  );

  return (
    <div>
      <div className="admin-header">
        <h2>Quản lý Khách hàng</h2>
        <input
          type="text"
          placeholder="Tìm theo tên, email, SĐT..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '260px' }}
        />
      </div>

      <table className="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Họ tên</th>
            <th>Email</th>
            <th>Số điện thoại</th>
            <th>Ngày đăng ký</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((c) => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.full_name || c.name}</td>
              <td>{c.email || '—'}</td>
              <td>{c.phone || '—'}</td>
              <td>{c.created_at ? new Date(c.created_at).toLocaleDateString('vi-VN') : '—'}</td>
              <td>
                <button className="btn btn-danger" onClick={() => handleDelete(c.id)}>Xóa</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

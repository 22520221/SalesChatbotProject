import React, { useEffect, useState } from 'react';
import adminApi from '../../services/adminApi';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCustomers = async () => {
    setLoading(true);
    setError('');

    try {
      const res = await adminApi.get('/customers');
      setCustomers(res.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể tải danh sách khách hàng!'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleView = async (id) => {
    setError('');
    setSelectedCustomer(null);

    try {
      const res = await adminApi.get(`/customers/${id}`);
      setSelectedCustomer(res.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể lấy thông tin khách hàng!'
      );
    }
  };

  const formatDate = (date) => {
    return date
      ? new Date(date).toLocaleDateString('vi-VN')
      : '—';
  };

  const search = keyword.trim().toLowerCase();

  const filtered = customers.filter((c) =>
    (c.FullName || '').toLowerCase().includes(search) ||
    (c.Email || '').toLowerCase().includes(search) ||
    (c.Phone || '').includes(search)
  );

  return (
    <div>
      <h2>Quản lý khách hàng</h2>

      {error && (
        <p style={{ color: '#dc2626', margin: '12px 0' }}>
          {error}
        </p>
      )}

      {/* Tìm kiếm khách hàng */}
      <div className="admin-card">
        <div className="form-group">
          <label>Tìm kiếm khách hàng</label>

          <input
            type="text"
            placeholder="Nhập họ tên, email hoặc số điện thoại..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>

        <p style={{ marginTop: '12px' }}>
          Tổng số khách hàng: <strong>{customers.length}</strong>
        </p>

        <p>
          Kết quả tìm kiếm: {filtered.length} khách hàng
        </p>
      </div>

      {/* Chi tiết khách hàng */}
      {selectedCustomer && (
        <div className="admin-card">
          <div className="admin-header">
            <h3>Thông tin chi tiết khách hàng</h3>

            <button
              className="btn btn-secondary"
              onClick={() => setSelectedCustomer(null)}
            >
              Đóng
            </button>
          </div>

          <p>
            <strong>Mã khách hàng:</strong>{' '}
            {selectedCustomer.CustomerID}
          </p>

          <p>
            <strong>Họ tên:</strong>{' '}
            {selectedCustomer.FullName}
          </p>

          <p>
            <strong>Email:</strong>{' '}
            {selectedCustomer.Email || 'Chưa cập nhật'}
          </p>

          <p>
            <strong>Số điện thoại:</strong>{' '}
            {selectedCustomer.Phone || 'Chưa cập nhật'}
          </p>

          <p>
            <strong>Messenger PSID:</strong>{' '}
            {selectedCustomer.MessengerPSID || 'Chưa liên kết'}
          </p>

          <p>
            <strong>Ngày đăng ký:</strong>{' '}
            {formatDate(selectedCustomer.CreatedAt)}
          </p>
        </div>
      )}

      {/* Danh sách khách hàng */}
      {loading ? (
        <div className="admin-card">
          Đang tải danh sách khách hàng...
        </div>
      ) : (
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
              <tr key={c.CustomerID}>
                <td>{c.CustomerID}</td>
                <td>{c.FullName}</td>
                <td>{c.Email || '—'}</td>
                <td>{c.Phone || '—'}</td>
                <td>{formatDate(c.CreatedAt)}</td>

                <td>
                  <button
                    className="btn btn-primary"
                    onClick={() => handleView(c.CustomerID)}
                  >
                    Xem chi tiết
                  </button>
                </td>
              </tr>
            ))}

            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  style={{ textAlign: 'center' }}
                >
                  Không tìm thấy khách hàng!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
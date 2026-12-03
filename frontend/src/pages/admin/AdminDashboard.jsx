import React, { useEffect, useState } from 'react';
import adminApi from '../../services/adminApi';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalCustomers: 0,
    totalProducts: 0,
    recentOrders: [],
  });

  useEffect(() => {
    adminApi.get('/dashboard/stats')
      .then((res) => {
        if (res.data.success) setStats(res.data.data);
      })
      .catch((err) => console.error('Lỗi tải thống kê:', err));
  }, []);

  return (
    <div>
      <div className="admin-header">
        <h2>Dashboard Thống Kê</h2>
      </div>

      <div className="stats-grid">
        <div className="stat-box">
          <h4>Tổng doanh thu</h4>
          <p>{Number(stats.totalRevenue).toLocaleString('vi-VN')} đ</p>
        </div>
        <div className="stat-box" style={{ borderLeftColor: '#10b981' }}>
          <h4>Tổng đơn hàng</h4>
          <p>{stats.totalOrders}</p>
        </div>
        <div className="stat-box" style={{ borderLeftColor: '#f59e0b' }}>
          <h4>Khách hàng</h4>
          <p>{stats.totalCustomers}</p>
        </div>
        <div className="stat-box" style={{ borderLeftColor: '#8b5cf6' }}>
          <h4>Sản phẩm</h4>
          <p>{stats.totalProducts}</p>
        </div>
      </div>

      <div className="admin-card">
        <h3>Đơn hàng mới nhất</h3>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Mã ĐH</th>
              <th>Khách hàng (ID)</th>
              <th>Tổng tiền</th>
              <th>Trạng thái</th>
              <th>Ngày tạo</th>
            </tr>
          </thead>
          <tbody>
            {stats.recentOrders.length === 0 ? (
              <tr><td colSpan="5">Chưa có đơn hàng nào.</td></tr>
            ) : (
              stats.recentOrders.map((o) => (
                <tr key={o.id}>
                  <td>#{o.id}</td>
                  <td>{o.customer_id}</td>
                  <td>{Number(o.total_amount).toLocaleString('vi-VN')} đ</td>
                  <td><span className="badge">{o.status}</span></td>
                  <td>{new Date(o.created_at).toLocaleString('vi-VN')}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

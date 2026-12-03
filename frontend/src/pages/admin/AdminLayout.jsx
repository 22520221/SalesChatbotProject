import React from 'react';
import { NavLink, Outlet, Navigate, useNavigate } from 'react-router-dom';
import './Admin.css';

export default function AdminLayout() {
  const navigate = useNavigate();
  const token = localStorage.getItem('adminToken');

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin/login');
  };

  const menus = [
    { path: '/admin/dashboard', label: '1. Dashboard thống kê' },
    { path: '/admin/categories', label: '2. Quản lý danh mục' },
    { path: '/admin/products', label: '3. Quản lý sản phẩm' },
    { path: '/admin/customers', label: '4. Quản lý khách hàng' },
    { path: '/admin/orders', label: '5. Quản lý đơn hàng' },
    { path: '/admin/payments', label: '6. Quản lý thanh toán' },
    { path: '/admin/policies', label: '7. Quản lý chính sách' },
    { path: '/admin/conversations', label: '8. Hội thoại khách hàng' },
  ];

  return (
    <div className="admin-container">
      <aside className="admin-sidebar">
        <h2>ADMIN DASHBOARD</h2>
        <nav className="admin-nav">
          {menus.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <button className="admin-logout-btn" onClick={handleLogout}>
          Đăng xuất
        </button>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}

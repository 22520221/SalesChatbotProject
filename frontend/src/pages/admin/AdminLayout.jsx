import React from 'react';
import {
  NavLink,
  Outlet,
  Navigate,
  useNavigate,
  useLocation
} from 'react-router-dom';

import {
  LayoutDashboard,
  Layers,
  Package,
  Users,
  ShoppingCart,
  CreditCard,
  FileText,
  MessageCircle,
  LogOut,
  UserCircle,
  ShieldCheck
} from 'lucide-react';

import './Admin.css';

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem('adminToken');

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin/login', { replace: true });
  };

  const menus = [
    {
      path: '/admin/dashboard',
      label: 'Tổng quan',
      icon: LayoutDashboard
    },
    {
      path: '/admin/categories',
      label: 'Quản lý danh mục',
      icon: Layers
    },
    {
      path: '/admin/products',
      label: 'Quản lý sản phẩm',
      icon: Package
    },
    {
      path: '/admin/customers',
      label: 'Quản lý khách hàng',
      icon: Users
    },
    {
      path: '/admin/orders',
      label: 'Quản lý đơn hàng',
      icon: ShoppingCart
    },
    {
      path: '/admin/payments',
      label: 'Quản lý thanh toán',
      icon: CreditCard
    },
    {
      path: '/admin/policies',
      label: 'Quản lý chính sách',
      icon: FileText
    },
    {
      path: '/admin/conversations',
      label: 'Hội thoại khách hàng',
      icon: MessageCircle
    }
  ];

  const currentMenu = menus.find(
    (item) => item.path === location.pathname
  );

  return (
    <div className="admin-container">

      {/* Sidebar */}
      <aside className="admin-sidebar">

        <div className="admin-brand">
          <ShieldCheck size={30} />
          <div>
            <h2>SalesChatbot</h2>
            <span>Hệ thống quản trị</span>
          </div>
        </div>

        <nav className="admin-nav">
          {menus.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  isActive ? 'active' : ''
                }
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <button
          className="admin-logout-btn"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          <span>Đăng xuất</span>
        </button>

      </aside>

      {/* Nội dung quản trị */}
      <main className="admin-main">

        {/* Header */}
        <header className="admin-topbar">
          <div className="admin-page-title">
            {currentMenu?.label || 'Tổng quan'}
          </div>

          <div className="admin-user-info">
            <UserCircle size={32} />
            <div>
              <strong>Admin</strong>
              <span>Quản trị viên</span>
            </div>
          </div>
        </header>

        {/* Nội dung trang */}
        <div className="admin-content">
          <Outlet />
        </div>

      </main>

    </div>
  );
}
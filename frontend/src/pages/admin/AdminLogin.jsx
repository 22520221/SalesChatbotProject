import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react';

import adminApi from '../../services/adminApi';
import './Admin.css';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError('');
    setLoading(true);

    try {
      const res = await adminApi.post('/auth/login', {
        email: email.trim(),
        password
      });

      const token = res.data.data?.token
        || res.data.token
        || res.data.accessToken;

      if (token) {
        localStorage.setItem('adminToken', token);
        navigate('/admin/dashboard', { replace: true });
      } else {
        setError('Không nhận được token xác thực.');
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể đăng nhập. Vui lòng thử lại.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">

        <div className="admin-login-heading">
          <ShieldCheck size={48} />
          <h2>SalesChatbot</h2>
          <p>Đăng nhập hệ thống quản trị</p>
        </div>

        {error && (
          <div className="admin-login-error">
            {error}
          </div>
        )}

        <form
          className="admin-login-form"
          onSubmit={handleSubmit}
        >
          <div className="form-group">
            <label htmlFor="admin-email">Email</label>

            <div className="admin-login-input">
              <Mail size={18} />

              <input
                id="admin-email"
                type="email"
                placeholder="Nhập email Admin"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="admin-password">Mật khẩu</label>

            <div className="admin-login-input">
              <Lock size={18} />

              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Nhập mật khẩu"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="admin-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword
                  ? 'Ẩn mật khẩu'
                  : 'Hiện mật khẩu'}
              >
                {showPassword
                  ? <EyeOff size={18} />
                  : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="admin-login-submit"
            disabled={loading}
          >
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>

        <div className="admin-login-footer">
          SalesChatbot - Hệ thống quản trị bán hàng
        </div>

      </div>
    </div>
  );
}
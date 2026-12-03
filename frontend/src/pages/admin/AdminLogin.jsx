import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import adminApi from '../../services/adminApi';
import './Admin.css';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      // Lưu ý: Nếu authController.js dùng trường 'email' thay vì 'username', hãy đổi key bên dưới
      const res = await adminApi.post('/auth/login', { username, email: username, password });
      const token = res.data.token || res.data.accessToken || res.data.data?.token;
      if (token) {
        localStorage.setItem('adminToken', token);
        navigate('/admin/dashboard');
      } else {
        setError('Không nhận được token xác thực từ máy chủ.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Sai tài khoản hoặc mật khẩu Admin.');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#0f172a' }}>
      <div className="admin-card" style={{ width: '100%', maxWidth: '380px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Đăng nhập Admin</h2>
        {error && <p style={{ color: '#dc2626', fontSize: '14px', marginBottom: '12px' }}>{error}</p>}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="form-group">
            <label>Tên đăng nhập / Email</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Mật khẩu</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary" style={{ padding: '10px', marginTop: '6px' }}>
            Đăng nhập hệ thống
          </button>
        </form>
      </div>
    </div>
  );
}

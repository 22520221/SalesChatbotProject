import React, { useEffect, useState } from 'react';
import adminApi from '../../services/adminApi';

export default function AdminPolicies() {
  const [policies, setPolicies] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ title: '', content: '' });

  const fetchPolicies = async () => {
    const res = await adminApi.get('/policies');
    setPolicies(res.data.data || res.data || []);
  };

  useEffect(() => {
    fetchPolicies();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      await adminApi.put(`/policies/${editingId}`, form);
    } else {
      await adminApi.post('/policies', form);
    }
    setEditingId(null);
    setForm({ title: '', content: '' });
    fetchPolicies();
  };

  const handleEdit = (pol) => {
    setEditingId(pol.id);
    setForm({ title: pol.title, content: pol.content });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Xóa chính sách này?')) {
      await adminApi.delete(`/policies/${id}`);
      fetchPolicies();
    }
  };

  return (
    <div>
      <h2>Quản lý Chính sách Bán hàng</h2>
      <div className="admin-card">
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div className="form-group">
            <label>Tiêu đề chính sách (VD: Chính sách đổi trả, Chính sách vận chuyển) *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Nội dung chi tiết *</label>
            <textarea
              rows="4"
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              required
            />
          </div>
          <div>
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Cập nhật chính sách' : 'Thêm chính sách'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => { setEditingId(null); setForm({ title: '', content: '' }); }}
              >
                Hủy
              </button>
            )}
          </div>
        </form>
      </div>

      <table className="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Tiêu đề</th>
            <th>Nội dung</th>
            <th style={{ width: '140px' }}>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {policies.map((pol) => (
            <tr key={pol.id}>
              <td>{pol.id}</td>
              <td><strong>{pol.title}</strong></td>
              <td style={{ whiteSpace: 'pre-line' }}>{pol.content}</td>
              <td>
                <button className="btn btn-warning" onClick={() => handleEdit(pol)}>Sửa</button>
                <button className="btn btn-danger" onClick={() => handleDelete(pol.id)}>Xóa</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

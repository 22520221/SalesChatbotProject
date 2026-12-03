import React, { useEffect, useState } from 'react';
import adminApi from '../../services/adminApi';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', description: '' });
  const [editingId, setEditingId] = useState(null);

  const fetchCategories = async () => {
    const res = await adminApi.get('/categories');
    setCategories(res.data.data || res.data || []);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      await adminApi.put(`/categories/${editingId}`, form);
    } else {
      await adminApi.post('/categories', form);
    }
    setForm({ name: '', description: '' });
    setEditingId(null);
    fetchCategories();
  };

  const handleEdit = (cat) => {
    setEditingId(cat.id);
    setForm({ name: cat.name, description: cat.description || '' });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc muốn xóa danh mục này?')) {
      await adminApi.delete(`/categories/${id}`);
      fetchCategories();
    }
  };

  return (
    <div>
      <h2>Quản lý Danh mục Sản phẩm</h2>
      <div className="admin-card">
        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Tên danh mục *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Mô tả</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div>
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Cập nhật' : 'Thêm danh mục'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => { setEditingId(null); setForm({ name: '', description: '' }); }}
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
            <th>Tên danh mục</th>
            <th>Mô tả</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((cat) => (
            <tr key={cat.id}>
              <td>{cat.id}</td>
              <td>{cat.name}</td>
              <td>{cat.description}</td>
              <td>
                <button className="btn btn-warning" onClick={() => handleEdit(cat)}>Sửa</button>
                <button className="btn btn-danger" onClick={() => handleDelete(cat.id)}>Xóa</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

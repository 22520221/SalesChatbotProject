import React, { useEffect, useState } from 'react';
import adminApi from '../../services/adminApi';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    category_id: '',
    name: '',
    price: '',
    stock: '',
    image_url: '',
    description: '',
  });

  const loadData = async () => {
    const [prodRes, catRes] = await Promise.all([
      adminApi.get('/products'),
      adminApi.get('/categories'),
    ]);
    setProducts(prodRes.data.data || prodRes.data || []);
    setCategories(catRes.data.data || catRes.data || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      category_id: Number(form.category_id),
    };
    if (editingId) {
      await adminApi.put(`/products/${editingId}`, payload);
    } else {
      await adminApi.post('/products', payload);
    }
    setEditingId(null);
    setForm({ category_id: '', name: '', price: '', stock: '', image_url: '', description: '' });
    loadData();
  };

  const handleEdit = (p) => {
    setEditingId(p.id);
    setForm({
      category_id: p.category_id || '',
      name: p.name || '',
      price: p.price || '',
      stock: p.stock ?? '',
      image_url: p.image_url || '',
      description: p.description || '',
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Xóa sản phẩm này?')) {
      await adminApi.delete(`/products/${id}`);
      loadData();
    }
  };

  return (
    <div>
      <h2>Quản lý Sản phẩm</h2>
      <div className="admin-card">
        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Danh mục *</label>
            <select
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
              required
            >
              <option value="">-- Chọn danh mục --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Tên sản phẩm *</label>
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Giá bán (VNĐ) *</label>
            <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Tồn kho *</label>
            <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Link hình ảnh</label>
            <input type="text" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Mô tả</label>
            <input type="text" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <button type="submit" className="btn btn-primary">{editingId ? 'Lưu sửa' : 'Thêm SP'}</button>
            {editingId && (
              <button type="button" className="btn btn-secondary" onClick={() => setEditingId(null)}>Hủy</button>
            )}
          </div>
        </form>
      </div>

      <table className="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Tên sản phẩm</th>
            <th>Danh mục</th>
            <th>Giá</th>
            <th>Kho</th>
            <th>Hành động</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.name}</td>
              <td>{categories.find((c) => c.id === p.category_id)?.name || p.category_id}</td>
              <td>{Number(p.price).toLocaleString('vi-VN')} đ</td>
              <td>{p.stock}</td>
              <td>
                <button className="btn btn-warning" onClick={() => handleEdit(p)}>Sửa</button>
                <button className="btn btn-danger" onClick={() => handleDelete(p.id)}>Xóa</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

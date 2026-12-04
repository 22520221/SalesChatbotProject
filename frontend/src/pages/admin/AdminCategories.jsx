import React, { useEffect, useState } from 'react';
import adminApi from '../../services/adminApi';

const initialForm = {
  CategoryName: '',
  Description: '',
  IsActive: true
};

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchCategories = async () => {
    try {
      const res = await adminApi.get('/categories');
      setCategories(res.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể tải danh sách danh mục!'
      );
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    try {
      const payload = {
        CategoryName: form.CategoryName.trim(),
        Description: form.Description.trim() || null
      };

      if (editingId !== null) {
        await adminApi.put(`/categories/${editingId}`, {
          ...payload,
          IsActive: form.IsActive
        });

        setSuccess('Cập nhật danh mục thành công!');
      } else {
        await adminApi.post('/categories', payload);

        setSuccess('Thêm danh mục thành công!');
      }

      resetForm();
      await fetchCategories();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể lưu danh mục!'
      );
    }
  };

  const handleEdit = (cat) => {
    setError('');
    setSuccess('');

    setEditingId(cat.CategoryID);

    setForm({
      CategoryName: cat.CategoryName || '',
      Description: cat.Description || '',
      IsActive: Boolean(cat.IsActive)
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa danh mục này?')) {
      return;
    }

    setError('');
    setSuccess('');

    try {
      await adminApi.delete(`/categories/${id}`);

      setSuccess('Xóa danh mục thành công!');

      if (editingId === id) {
        resetForm();
      }

      await fetchCategories();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể xóa danh mục!'
      );
    }
  };

  const filteredCategories = categories.filter((cat) =>
    (cat.CategoryName || '')
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  return (
    <div>
      <h2>Quản lý danh mục sản phẩm</h2>

      {error && (
        <p style={{ color: '#dc2626', margin: '12px 0' }}>
          {error}
        </p>
      )}

      {success && (
        <p style={{ color: '#16a34a', margin: '12px 0' }}>
          {success}
        </p>
      )}

      {/* Form thêm và sửa danh mục */}
      <div className="admin-card">
        <h3>
          {editingId !== null
            ? 'Chỉnh sửa danh mục'
            : 'Thêm danh mục mới'}
        </h3>

        <form
          className="admin-form"
          onSubmit={handleSubmit}
        >
          <div className="form-group">
            <label>Tên danh mục *</label>

            <input
              type="text"
              value={form.CategoryName}
              maxLength={150}
              onChange={(e) =>
                setForm({
                  ...form,
                  CategoryName: e.target.value
                })
              }
              required
            />
          </div>

          <div className="form-group">
            <label>Mô tả</label>

            <input
              type="text"
              value={form.Description}
              onChange={(e) =>
                setForm({
                  ...form,
                  Description: e.target.value
                })
              }
            />
          </div>

          {editingId !== null && (
            <div className="form-group">
              <label>Trạng thái</label>

              <select
                value={String(form.IsActive)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    IsActive: e.target.value === 'true'
                  })
                }
              >
                <option value="true">Hoạt động</option>
                <option value="false">Ngừng hoạt động</option>
              </select>
            </div>
          )}

          <div>
            <button
              type="submit"
              className="btn btn-primary"
            >
              {editingId !== null
                ? 'Cập nhật'
                : 'Thêm danh mục'}
            </button>

            {editingId !== null && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={resetForm}
              >
                Hủy
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Tìm kiếm */}
      <div className="admin-card">
        <div className="form-group">
          <label>Tìm kiếm danh mục</label>

          <input
            type="text"
            placeholder="Nhập tên danh mục..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <p style={{ marginTop: '12px' }}>
          Tổng số: {filteredCategories.length} danh mục
        </p>
      </div>

      {/* Danh sách danh mục */}
      <table className="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Tên danh mục</th>
            <th>Mô tả</th>
            <th>Trạng thái</th>
            <th>Hành động</th>
          </tr>
        </thead>

        <tbody>
          {filteredCategories.map((cat) => (
            <tr key={cat.CategoryID}>
              <td>{cat.CategoryID}</td>
              <td>{cat.CategoryName}</td>
              <td>{cat.Description || '—'}</td>

              <td>
                <span
                  style={{
                    color: cat.IsActive
                      ? '#16a34a'
                      : '#dc2626',
                    fontWeight: 600
                  }}
                >
                  {cat.IsActive
                    ? 'Hoạt động'
                    : 'Ngừng hoạt động'}
                </span>
              </td>

              <td>
                <button
                  className="btn btn-warning"
                  onClick={() => handleEdit(cat)}
                >
                  Sửa
                </button>

                <button
                  className="btn btn-danger"
                  onClick={() =>
                    handleDelete(cat.CategoryID)
                  }
                >
                  Xóa
                </button>
              </td>
            </tr>
          ))}

          {filteredCategories.length === 0 && (
            <tr>
              <td colSpan={5} style={{ textAlign: 'center' }}>
                Không tìm thấy danh mục!
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
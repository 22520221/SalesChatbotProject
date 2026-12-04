import React, { useEffect, useState } from 'react';
import adminApi from '../../services/adminApi';

const initialForm = {
  CategoryID: '',
  ProductName: '',
  Price: '',
  StockQuantity: '',
  ImageURL: '',
  Description: '',
  IsActive: true
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        adminApi.get('/products'),
        adminApi.get('/categories')
      ]);

      setProducts(prodRes.data.data || []);
      setCategories(catRes.data.data || []);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể tải dữ liệu!'
      );
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    try {
      const payload = {
        CategoryID: Number(form.CategoryID),
        ProductName: form.ProductName.trim(),
        Price: Number(form.Price),
        StockQuantity: Number(form.StockQuantity),
        ImageURL: form.ImageURL.trim() || null,
        Description: form.Description.trim() || null,
        IsActive: form.IsActive
      };

      if (editingId !== null) {
        await adminApi.put(
          `/products/${editingId}`,
          payload
        );

        setSuccess('Cập nhật sản phẩm thành công!');
      } else {
        await adminApi.post('/products', payload);

        setSuccess('Thêm sản phẩm thành công!');
      }

      resetForm();
      await loadData();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể lưu sản phẩm!'
      );
    }
  };

  const handleEdit = (p) => {
    setError('');
    setSuccess('');

    setEditingId(p.ProductID);

    setForm({
      CategoryID: p.CategoryID ?? '',
      ProductName: p.ProductName || '',
      Price: p.Price ?? '',
      StockQuantity: p.StockQuantity ?? '',
      ImageURL: p.ImageURL || '',
      Description: p.Description || '',
      IsActive: Boolean(p.IsActive)
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm(
      'Bạn có chắc muốn ngừng kinh doanh sản phẩm này?'
    )) {
      return;
    }

    setError('');
    setSuccess('');

    try {
      await adminApi.delete(`/products/${id}`);

      setSuccess('Ngừng kinh doanh sản phẩm thành công!');

      if (editingId === id) {
        resetForm();
      }

      await loadData();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể ngừng kinh doanh sản phẩm!'
      );
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchSearch = (p.ProductName || '')
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    const matchCategory =
      !categoryFilter ||
      String(p.CategoryID) === categoryFilter;

    const matchStatus =
      !statusFilter ||
      String(Boolean(p.IsActive)) === statusFilter;

    return matchSearch && matchCategory && matchStatus;
  });

  return (
    <div>
      <h2>Quản lý sản phẩm</h2>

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

      {/* Form thêm và sửa sản phẩm */}
      <div className="admin-card">
        <h3>
          {editingId !== null
            ? 'Chỉnh sửa sản phẩm'
            : 'Thêm sản phẩm mới'}
        </h3>

        <form
          className="admin-form"
          onSubmit={handleSubmit}
        >
          <div className="form-group">
            <label>Danh mục *</label>

            <select
              name="CategoryID"
              value={form.CategoryID}
              onChange={handleChange}
              required
            >
              <option value="">
                -- Chọn danh mục --
              </option>

              {categories.map((c) => (
                <option
                  key={c.CategoryID}
                  value={c.CategoryID}
                >
                  {c.CategoryName}
                  {!c.IsActive ? ' (Ngừng hoạt động)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Tên sản phẩm *</label>

            <input
              type="text"
              name="ProductName"
              value={form.ProductName}
              onChange={handleChange}
              maxLength={200}
              required
            />
          </div>

          <div className="form-group">
            <label>Giá bán (VNĐ) *</label>

            <input
              type="number"
              name="Price"
              value={form.Price}
              onChange={handleChange}
              min="0"
              step="0.01"
              required
            />
          </div>

          <div className="form-group">
            <label>Tồn kho *</label>

            <input
              type="number"
              name="StockQuantity"
              value={form.StockQuantity}
              onChange={handleChange}
              min="0"
              max="2147483647"
              step="1"
              required
            />
          </div>

          <div className="form-group">
            <label>Link hình ảnh</label>

            <input
              type="text"
              name="ImageURL"
              value={form.ImageURL}
              onChange={handleChange}
              maxLength={500}
              placeholder="https://..."
            />
          </div>

          <div className="form-group">
            <label>Mô tả</label>

            <textarea
              name="Description"
              value={form.Description}
              onChange={handleChange}
              rows={2}
            />
          </div>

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
              <option value="true">Đang kinh doanh</option>
              <option value="false">Ngừng kinh doanh</option>
            </select>
          </div>

          <div>
            <button
              type="submit"
              className="btn btn-primary"
            >
              {editingId !== null
                ? 'Cập nhật'
                : 'Thêm sản phẩm'}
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

      {/* Tìm kiếm và lọc */}
      <div className="admin-card">
        <div className="admin-form">

          <div className="form-group">
            <label>Tìm kiếm sản phẩm</label>

            <input
              type="text"
              placeholder="Nhập tên sản phẩm..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Danh mục</label>

            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value)
              }
            >
              <option value="">Tất cả danh mục</option>

              {categories.map((c) => (
                <option
                  key={c.CategoryID}
                  value={c.CategoryID}
                >
                  {c.CategoryName}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Trạng thái</label>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value)
              }
            >
              <option value="">Tất cả trạng thái</option>
              <option value="true">Đang kinh doanh</option>
              <option value="false">Ngừng kinh doanh</option>
            </select>
          </div>

        </div>

        <p style={{ marginTop: '12px' }}>
          Tổng số: {filteredProducts.length} sản phẩm
        </p>
      </div>

      {/* Danh sách sản phẩm */}
      <table className="admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Hình ảnh</th>
            <th>Tên sản phẩm</th>
            <th>Danh mục</th>
            <th>Giá bán</th>
            <th>Tồn kho</th>
            <th>Trạng thái</th>
            <th>Hành động</th>
          </tr>
        </thead>

        <tbody>
          {filteredProducts.map((p) => (
            <tr key={p.ProductID}>

              <td>{p.ProductID}</td>

              <td>
                {p.ImageURL ? (
                  <img
                    src={p.ImageURL}
                    alt={p.ProductName}
                    style={{
                      width: '55px',
                      height: '55px',
                      objectFit: 'contain',
                      borderRadius: '6px'
                    }}
                    onError={(e) => {
                      e.currentTarget.style.visibility = 'hidden';
                    }}
                  />
                ) : (
                  <span>Chưa có ảnh</span>
                )}
              </td>

              <td>{p.ProductName}</td>

              <td>
                {categories.find(
                  (c) => c.CategoryID === p.CategoryID
                )?.CategoryName || p.CategoryID}
              </td>

              <td>
                {Number(p.Price).toLocaleString('vi-VN')} đ
              </td>

              <td>{p.StockQuantity}</td>

              <td>
                <span
                  style={{
                    color: p.IsActive
                      ? '#16a34a'
                      : '#dc2626',
                    fontWeight: 600
                  }}
                >
                  {p.IsActive
                    ? 'Đang kinh doanh'
                    : 'Ngừng kinh doanh'}
                </span>
              </td>

              <td>
                <button
                  className="btn btn-warning"
                  onClick={() => handleEdit(p)}
                >
                  Sửa
                </button>

                {p.IsActive && (
                  <button
                    className="btn btn-danger"
                    onClick={() =>
                      handleDelete(p.ProductID)
                    }
                  >
                    Ngừng bán
                  </button>
                )}
              </td>

            </tr>
          ))}

          {filteredProducts.length === 0 && (
            <tr>
              <td colSpan={8} style={{ textAlign: 'center' }}>
                Không tìm thấy sản phẩm!
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
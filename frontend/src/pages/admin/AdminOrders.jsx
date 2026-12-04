import React, { useEffect, useState } from 'react';
import adminApi from '../../services/adminApi';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [selectedItems, setSelectedItems] = useState(null);
  const [viewingOrderId, setViewingOrderId] = useState(null);

  const fetchOrders = async () => {
    const res = await adminApi.get('/orders');
    setOrders(res.data.data || res.data || []);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    await adminApi.put(`/orders/${orderId}`, { status: newStatus });
    fetchOrders();
  };

  const handleViewItems = async (orderId) => {
    setViewingOrderId(orderId);
    const res = await adminApi.get('/order-items');
    const allItems = res.data.data || res.data || [];
    setSelectedItems(allItems.filter((item) => item.order_id === orderId));
  };

  return (
    <div>
      <h2>Quản lý Đơn hàng</h2>

      {viewingOrderId && selectedItems && (
        <div className="admin-card" style={{ borderLeft: '4px solid #2563eb' }}>
          <div className="admin-header">
            <h3>Chi tiết đơn hàng #{viewingOrderId}</h3>
            <button className="btn btn-secondary" onClick={() => setViewingOrderId(null)}>Đóng</button>
          </div>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Mã SP</th>
                <th>Số lượng</th>
                <th>Đơn giá</th>
                <th>Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              {selectedItems.map((item) => (
                <tr key={item.id}>
                  <td>SP #{item.product_id}</td>
                  <td>{item.quantity}</td>
                  <td>{Number(item.price).toLocaleString('vi-VN')} đ</td>
                  <td>{(item.quantity * item.price).toLocaleString('vi-VN')} đ</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <table className="admin-table">
        <thead>
          <tr>
            <th>Mã ĐH</th>
            <th>Khách hàng</th>
            <th>Tổng tiền</th>
            <th>Địa chỉ giao</th>
            <th>Trạng thái</th>
            <th>Chi tiết</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td>#{o.id}</td>
              <td>KH #{o.customer_id}</td>
              <td>{Number(o.total_amount).toLocaleString('vi-VN')} đ</td>
              <td>{o.shipping_address || '—'}</td>
              <td>
                <select
                  value={o.status}
                  onChange={(e) => handleStatusChange(o.id, e.target.value)}
                  style={{ padding: '4px 8px', borderRadius: '4px' }}
                >
                  <option value="pending">Chờ xác nhận (pending)</option>
                  <option value="confirmed">Đã xác nhận (confirmed)</option>
                  <option value="shipping">Đang giao (shipping)</option>
                  <option value="delivered">Đã giao (delivered)</option>
                  <option value="cancelled">Đã hủy (cancelled)</option>
                </select>
              </td>
              <td>
                <button className="btn btn-primary" onClick={() => handleViewItems(o.id)}>
                  Xem SP
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import adminApi from '../../services/adminApi';

const orderStatuses = {
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  SHIPPING: 'Đang giao hàng',
  COMPLETED: 'Hoàn thành',
  CANCELLED: 'Đã hủy'
};

const paymentStatuses = {
  UNPAID: 'Chưa thanh toán',
  PAID: 'Đã thanh toán',
  FAILED: 'Thanh toán thất bại',
  REFUNDED: 'Đã hoàn tiền'
};

const paymentMethods = {
  COD: 'Thanh toán khi nhận hàng',
  BANK_TRANSFER: 'Chuyển khoản',
  SANDBOX: 'Thanh toán mô phỏng'
};

const statusColors = {
  PENDING: '#d97706',
  CONFIRMED: '#2563eb',
  SHIPPING: '#7c3aed',
  COMPLETED: '#16a34a',
  CANCELLED: '#dc2626'
};

const allowedTransitions = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['SHIPPING', 'CANCELLED'],
  SHIPPING: ['COMPLETED'],
  COMPLETED: [],
  CANCELLED: []
};

const getAllowedStatuses = (order) => {
  const statuses = allowedTransitions[order.OrderStatus] || [];

  return statuses.filter(
    (status) =>
      status !== 'CANCELLED' ||
      order.PaymentStatus !== 'PAID'
  );
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderItems, setOrderItems] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [success, setSuccess] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    setError('');

    try {
      const res = await adminApi.get('/orders');
      setOrders(res.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Không thể tải danh sách đơn hàng!'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleViewOrder = async (orderId) => {
  setError('');
  setSelectedOrder(null);
  setOrderItems([]);
  setDetailLoading(true);

  try {
    const [orderRes, itemsRes] = await Promise.all([
      adminApi.get(`/orders/${orderId}`),
      adminApi.get(`/order-items/order/${orderId}`)
    ]);

    setSelectedOrder(orderRes.data.data);
    setOrderItems(itemsRes.data.data || []);

  } catch (err) {
    setError(
      err.response?.data?.message ||
      'Không thể tải chi tiết đơn hàng!'
    );
  } finally {
    setDetailLoading(false);
  }
};

const handleCloseDetail = () => {
  setSelectedOrder(null);
  setOrderItems([]);
};

const handleStatusChange = async (orderId, newStatus) => {
  if (updating) return;

  if (!window.confirm(
    `Bạn có chắc muốn chuyển đơn hàng sang trạng thái "${orderStatuses[newStatus]}"?`
  )) {
    return;
  }

  setError('');
  setSuccess('');
  setUpdating(true);

  try {
    // Lấy thông tin đơn hàng mới nhất
    const res = await adminApi.get(`/orders/${orderId}`);
    const order = res.data.data;

    // Kiểm tra trạng thái hợp lệ
    if (!getAllowedStatuses(order).includes(newStatus)) {
      setError('Không thể chuyển sang trạng thái này!');
      return;
    }

    // Giữ nguyên thông tin, chỉ thay đổi trạng thái
    const payload = {
      CustomerID: order.CustomerID,
      AddressID: order.AddressID,
      RecipientName: order.RecipientName,
      RecipientPhone: order.RecipientPhone,
      ShippingAddress: order.ShippingAddress,
      TotalAmount: order.TotalAmount,
      OrderSource: order.OrderSource,
      PaymentMethod: order.PaymentMethod,
      PaymentStatus: order.PaymentStatus,
      Note: order.Note,
      OrderStatus: newStatus
    };

    const updateRes = await adminApi.put(
      `/orders/${orderId}`,
      payload
    );

    setSuccess('Cập nhật trạng thái đơn hàng thành công!');

    if (selectedOrder?.OrderID === orderId) {
      setSelectedOrder(updateRes.data.data);
    }

    await fetchOrders();

  } catch (err) {
    setError(
      err.response?.data?.message ||
      'Không thể cập nhật trạng thái đơn hàng!'
    );
  } finally {
    setUpdating(false);
  }
};

  const formatMoney = (amount) => {
    return Number(amount || 0).toLocaleString('vi-VN') + ' đ';
  };

  const formatDate = (date) => {
    return date
      ? new Date(date).toLocaleString('vi-VN')
      : '—';
  };

  const search = keyword.trim().toLowerCase();

  const filteredOrders = orders.filter((o) => {
    const matchSearch =
      (o.OrderCode || '').toLowerCase().includes(search) ||
      (o.CustomerName || '').toLowerCase().includes(search) ||
      (o.RecipientName || '').toLowerCase().includes(search);

    const matchStatus =
      !statusFilter ||
      o.OrderStatus === statusFilter;

    return matchSearch && matchStatus;
  });

  return (
    <div>
      <h2>Quản lý đơn hàng</h2>

      {success && (
        <p style={{ color: '#16a34a', margin: '12px 0' }}>
          {success}
        </p>
      )}

      {error && (
        <p style={{ color: '#dc2626', margin: '12px 0' }}>
          {error}
        </p>
      )}

      {/* Tìm kiếm và lọc đơn hàng */}
      <div className="admin-card">
        <div className="admin-form">

          <div className="form-group">
            <label>Tìm kiếm đơn hàng</label>

            <input
              type="text"
              placeholder="Nhập mã đơn hoặc tên khách hàng..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Trạng thái đơn hàng</label>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value)
              }
            >
              <option value="">Tất cả trạng thái</option>

              {Object.entries(orderStatuses).map(
                ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                )
              )}
            </select>
          </div>

          <div>
            <button
              className="btn btn-secondary"
              onClick={fetchOrders}
              disabled={loading}
            >
              Làm mới
            </button>
          </div>

        </div>

        <p style={{ marginTop: '12px' }}>
          Tổng số đơn hàng: <strong>{orders.length}</strong>
        </p>

        <p>
          Kết quả tìm kiếm: {filteredOrders.length} đơn hàng
        </p>
      </div>

{/* Chi tiết đơn hàng */}
{detailLoading && (
  <div className="admin-card">
    Đang tải chi tiết đơn hàng...
  </div>
)}

{selectedOrder && (
  <div
    className="admin-card"
    style={{ borderLeft: '4px solid #2563eb' }}
  >
    <div className="admin-header">
      <h3>
        Chi tiết đơn hàng {selectedOrder.OrderCode}
      </h3>

      <button
        className="btn btn-secondary"
        onClick={handleCloseDetail}
      >
        Đóng
      </button>
    </div>

    <p>
      <strong>Khách hàng:</strong>{' '}
      {selectedOrder.CustomerName || selectedOrder.RecipientName}
    </p>

    <p>
      <strong>Người nhận:</strong>{' '}
      {selectedOrder.RecipientName}
    </p>

    <p>
      <strong>Số điện thoại:</strong>{' '}
      {selectedOrder.RecipientPhone}
    </p>

    <p>
      <strong>Địa chỉ giao hàng:</strong>{' '}
      {selectedOrder.ShippingAddress}
    </p>

    <p>
      <strong>Ngày đặt hàng:</strong>{' '}
      {formatDate(selectedOrder.OrderDate)}
    </p>

    <p>
      <strong>Nguồn đơn hàng:</strong>{' '}
      {selectedOrder.OrderSource}
    </p>

    <p>
      <strong>Phương thức thanh toán:</strong>{' '}
      {paymentMethods[selectedOrder.PaymentMethod]}
    </p>

    <p>
      <strong>Trạng thái thanh toán:</strong>{' '}
      {paymentStatuses[selectedOrder.PaymentStatus]}
    </p>

    <p>
      <strong>Trạng thái đơn hàng:</strong>{' '}
      {orderStatuses[selectedOrder.OrderStatus]}
    </p>

    <p>
      <strong>Ghi chú:</strong>{' '}
      {selectedOrder.Note || 'Không có'}
    </p>

    <h3 style={{ marginTop: '20px' }}>
      Sản phẩm trong đơn hàng
    </h3>

    <table className="admin-table">
      <thead>
        <tr>
          <th>Mã sản phẩm</th>
          <th>Tên sản phẩm</th>
          <th>Đơn giá</th>
          <th>Số lượng</th>
          <th>Thành tiền</th>
        </tr>
      </thead>

      <tbody>
        {orderItems.map((item) => (
          <tr key={item.OrderItemID}>
            <td>{item.ProductID}</td>
            <td>{item.ProductName}</td>
            <td>{formatMoney(item.UnitPrice)}</td>
            <td>{item.Quantity}</td>
            <td>{formatMoney(item.Subtotal)}</td>
          </tr>
        ))}

        {orderItems.length === 0 && (
          <tr>
            <td
              colSpan={5}
              style={{ textAlign: 'center' }}
            >
              Đơn hàng chưa có sản phẩm!
            </td>
          </tr>
        )}
      </tbody>
    </table>

    <h3 style={{ marginTop: '16px', textAlign: 'right' }}>
      Tổng tiền: {formatMoney(selectedOrder.TotalAmount)}
    </h3>
  </div>
)}


      {/* Danh sách đơn hàng */}
      {loading ? (
        <div className="admin-card">
          Đang tải danh sách đơn hàng...
        </div>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Mã đơn hàng</th>
              <th>Khách hàng</th>
              <th>Ngày đặt</th>
              <th>Tổng tiền</th>
              <th>Nguồn đơn</th>
              <th>Thanh toán</th>
              <th>Trạng thái</th>
              <th>Hành động</th>
            </tr>
          </thead>

          <tbody>
            {filteredOrders.map((o) => (
              <tr key={o.OrderID}>

                <td>
                  <strong>{o.OrderCode}</strong>
                </td>

                <td>
                  {o.CustomerName || o.RecipientName}
                </td>

                <td>{formatDate(o.OrderDate)}</td>

                <td>{formatMoney(o.TotalAmount)}</td>

                <td>{o.OrderSource || '—'}</td>

                <td>
                  <div>
                    {paymentMethods[o.PaymentMethod] ||
                      o.PaymentMethod}
                  </div>

                  <small>
                    {paymentStatuses[o.PaymentStatus] ||
                      o.PaymentStatus}
                  </small>
                </td>

                <td>
                  <span
                    style={{
                      color: statusColors[o.OrderStatus],
                      fontWeight: 600
                    }}
                  >
                    {orderStatuses[o.OrderStatus] ||
                      o.OrderStatus}
                  </span>

                  {getAllowedStatuses(o).length > 0 && (
                    <div style={{ marginTop: '8px' }}>
                      <select
                        value=""
                        disabled={updating || detailLoading}
                        onChange={(e) => {
                          if (e.target.value) {
                            handleStatusChange(
                              o.OrderID,
                              e.target.value
                            );
                          }
                        }}
                        style={{
                          padding: '6px',
                          borderRadius: '4px',
                          border: '1px solid #cbd5e1'
                        }}
                      >
                        <option value="">
                          Cập nhật trạng thái
                        </option>

                        {getAllowedStatuses(o).map((status) => (
                          <option key={status} value={status}>
                            {orderStatuses[status]}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </td>
                <td>
                  <button
                    className="btn btn-primary"
                    onClick={() => handleViewOrder(o.OrderID)}
                    disabled={detailLoading}
                  >
                    Xem chi tiết
                  </button>
                </td>

              </tr>
            ))}

            {filteredOrders.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  style={{ textAlign: 'center' }}
                >
                  Không tìm thấy đơn hàng!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
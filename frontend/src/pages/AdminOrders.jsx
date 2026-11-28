
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './AdminOrders.css';

const API_URL = 'http://localhost:5000';

function AdminOrders() {
  const { token } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [updatingOrder, setUpdatingOrder] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const orderStatuses = [
    'Pending',
    'Processing',
    'Shipped',
    'Delivered',
    'Cancelled'
  ];

  const fetchOrders = async () => {
    try {
      setError('');

      const response = await fetch(`${API_URL}/api/admin/orders`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to fetch orders.');
      }

      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchOrders();
    } else {
      setLoading(false);
      setError('Admin authentication token not found.');
    }
  }, [token]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingOrder(orderId);
      setMessage('');
      setError('');

      const response = await fetch(
        `${API_URL}/api/admin/orders/${orderId}/status`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            order_status: newStatus
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to update order status.');
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === orderId
            ? { ...order, order_status: newStatus }
            : order
        )
      );

      setSelectedOrder((previousOrder) =>
        previousOrder?.id === orderId
          ? { ...previousOrder, order_status: newStatus }
          : previousOrder
      );

      setMessage(`Order #${orderId} status updated to ${newStatus}.`);

    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingOrder(null);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString('en-IN');
  };

  if (loading) {
    return <div className="admin-orders-page">Loading orders...</div>;
  }

  return (
    <div className="admin-orders-page">

      <div className="admin-orders-header">
        <div>
          <h2>Manage Orders</h2>
          <p>View and manage customer orders</p>
        </div>

        <div className="admin-orders-count">
          Total Orders: {orders.length}
        </div>
      </div>

      {message && (
        <div className="admin-orders-success">
          {message}
        </div>
      )}

      {error && (
        <div className="admin-orders-error">
          {error}
        </div>
      )}

      {orders.length === 0 && !error && (
        <div className="admin-orders-empty">
          No customer orders found.
        </div>
      )}

      {orders.length > 0 && (
        <div className="admin-orders-table-wrapper">
          <table className="admin-orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total Amount</th>
                <th>Payment</th>
                <th>Order Status</th>
                <th>Update Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>#{order.id}</td>

                  <td>
                    <strong>{order.customer_name}</strong>
                    <small>{order.customer_email}</small>
                  </td>

                  <td>{formatDate(order.created_at)}</td>

                  <td>{order.total_items}</td>

                  <td>
                    ₹{Number(order.total_amount).toFixed(2)}
                  </td>

                  <td>{order.payment_status}</td>

                  <td>
                    <span
                      className={`order-status ${String(order.order_status).toLowerCase()}`}
                    >
                      {order.order_status}
                    </span>
                  </td>

                  <td>
                    <select
                      className="order-status-select"
                      value={order.order_status}
                      disabled={updatingOrder === order.id}
                      onChange={(e) =>
                        handleStatusChange(order.id, e.target.value)
                      }
                    >
                      {orderStatuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>

                    {updatingOrder === order.id && (
                      <small>Updating...</small>
                    )}
                  </td>

                  <td>
                    <button
                      className="view-order-btn"
                      onClick={() => setSelectedOrder(order)}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedOrder && (
        <div className="order-modal-overlay">
          <div className="order-modal">

            <div className="order-modal-header">
              <h3>Order #{selectedOrder.id}</h3>

              <button
                className="close-order-modal"
                onClick={() => setSelectedOrder(null)}
              >
                ×
              </button>
            </div>

            <h4>Customer Details</h4>

            <p><strong>Name:</strong> {selectedOrder.customer_name}</p>
            <p><strong>Email:</strong> {selectedOrder.customer_email}</p>
            <p><strong>Phone:</strong> {selectedOrder.phone}</p>

            <p>
              <strong>Address:</strong>{' '}
              {selectedOrder.address}, {selectedOrder.city},{' '}
              {selectedOrder.state} - {selectedOrder.pincode}
            </p>

            <h4>Purchased Products</h4>

            {selectedOrder.items?.map((item) => (
              <div className="admin-order-item" key={item.id}>
                {item.product_image && (
                  <img
                    src={
                      item.product_image.startsWith('http')
                        ? item.product_image
                        : `${API_URL}${item.product_image}`
                    }
                    alt={item.product_name}
                  />
                )}

                <div>
                  <strong>{item.product_name}</strong>
                  <p>Quantity: {item.quantity}</p>
                  <p>Price: ₹{Number(item.price).toFixed(2)}</p>
                  <p>Subtotal: ₹{Number(item.subtotal).toFixed(2)}</p>
                </div>
              </div>
            ))}

            <div className="admin-order-total">
              <p>
                <strong>Payment Method:</strong>{' '}
                {selectedOrder.payment_method}
              </p>

              <p>
                <strong>Payment Status:</strong>{' '}
                {selectedOrder.payment_status}
              </p>

              <p>
                <strong>Order Status:</strong>{' '}
                {selectedOrder.order_status}
              </p>

              <h3>
                Total: ₹{Number(selectedOrder.total_amount).toFixed(2)}
              </h3>

              <p>
                <strong>Order Date:</strong>{' '}
                {formatDate(selectedOrder.created_at)}
              </p>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default AdminOrders;

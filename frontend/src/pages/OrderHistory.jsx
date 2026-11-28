
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';

function OrderHistory() {
  const { user, token } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch order history from MySQL through backend API
  useEffect(() => {
    const fetchOrders = async () => {
      if (!user?.id || !token) {
        setOrders([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError('');

        const response = await axios.get(
          'http://localhost:5000/api/orders',
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.data.success) {
          setOrders(response.data.orders || []);
        } else {
          setOrders([]);
          setError(response.data.message || 'Unable to load orders.');
        }

      } catch (err) {
        console.error('Order history error:', err);

        setError(
          err.response?.data?.message ||
          'Unable to load order history. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user?.id, token]);

  return (
    <>
      <Navbar />

      <main className="order-history-page section-container">

        <div className="order-history-header">
          <h1>My Orders</h1>
          <p>View your previous purchases and order details.</p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="empty-orders">
            <h2>Loading Orders...</h2>
            <p>Please wait while we retrieve your order history.</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="empty-orders">
            <h2>Unable to Load Orders</h2>
            <p>{error}</p>
          </div>
        )}

        {/* Empty Orders */}
        {!loading && !error && orders.length === 0 && (
          <div className="empty-orders">
            <h2>No Orders Yet</h2>
            <p>You haven't placed any orders yet.</p>

            <Link to="/products" className="shop-now-btn">
              Start Shopping
            </Link>
          </div>
        )}

        {/* Order History */}
        {!loading && !error && orders.length > 0 && (
          <div className="orders-list">

            {orders.map((order) => (
              <div className="order-card" key={order.id}>

                {/* Order Header */}
                <div className="order-card-header">
                  <div>
                    <h3>Order #{order.id}</h3>

                    <p>
                      Placed on{' '}
                      {new Date(order.created_at).toLocaleDateString('en-IN')}
                    </p>
                  </div>

                  <span className="order-status">
                    {order.order_status}
                  </span>
                </div>

                {/* Purchased Products */}
                <div className="order-products">

                  {order.items?.map((item) => (
                    <div className="order-product" key={item.id}>

                      <div className="order-product-info">
                        <h4>{item.product_name}</h4>

                        <p>
                          Quantity: {item.quantity}
                        </p>
                      </div>

                      <strong>
                        ₹{Number(item.subtotal).toLocaleString('en-IN')}
                      </strong>

                    </div>
                  ))}

                </div>

                {/* Order Details */}
                <div className="order-details">

                  <div>
                    <span>Payment Method</span>
                    <strong>{order.payment_method}</strong>
                  </div>

                  <div>
                    <span>Payment Status</span>
                    <strong>{order.payment_status}</strong>
                  </div>

                  <div>
                    <span>Customer Name</span>
                    <strong>{order.customer_name}</strong>
                  </div>

                  <div>
                    <span>Mobile Number</span>
                    <strong>{order.phone}</strong>
                  </div>

                  <div>
                    <span>Delivery Address</span>

                    <strong>
                      {order.address}, {order.city}, {order.state} - {order.pincode}
                    </strong>
                  </div>

                </div>

                {/* Total */}
                <div className="order-total">
                  <span>Total Amount</span>

                  <strong>
                    ₹{Number(order.total_amount).toLocaleString('en-IN')}
                  </strong>
                </div>

                {/* Transaction Reference */}
                {order.payments?.length > 0 && (
                  <div className="order-details">
                    <div>
                      <span>Transaction Reference</span>
                      <strong>
                        {order.payments[0].transaction_reference}
                      </strong>
                    </div>
                  </div>
                )}

              </div>
            ))}

          </div>
        )}

      </main>

      <Footer />
    </>
  );
}

export default OrderHistory;


import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FaUsers,
  FaBox,
  FaShoppingCart,
  FaRupeeSign,
  FaPlus,
  FaList,
  FaClipboardList,
  FaSyncAlt
} from 'react-icons/fa';
import './AdminDashboard.css';

const API_URL = 'http://localhost:5000';

function AdminDashboard() {
  const { token, user } = useAuth();

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(
        `${API_URL}/api/admin/dashboard`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to load dashboard.');
      }

      setStats(data.stats);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchDashboardStats();
    } else {
      setLoading(false);
      setError('Authentication token not found.');
    }
  }, [token]);

  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: <FaUsers />,
      color: 'blue'
    },
    {
      title: 'Total Products',
      value: stats.totalProducts,
      icon: <FaBox />,
      color: 'green'
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders,
      icon: <FaShoppingCart />,
      color: 'orange'
    },
    {
      title: 'Total Revenue',
      value: `₹${Number(stats.totalRevenue).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })}`,
      icon: <FaRupeeSign />,
      color: 'purple'
    }
  ];

  return (
    <div className="admin-dashboard">

      {/* Dashboard Header */}
      <div className="dashboard-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Welcome back, {user?.name || 'Administrator'}!</p>
        </div>

        <button
          className="dashboard-refresh-btn"
          onClick={fetchDashboardStats}
          disabled={loading}
        >
          <FaSyncAlt />
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="dashboard-stats-grid">
        {statCards.map((card) => (
          <div className="dashboard-stat-card" key={card.title}>
            <div className={`dashboard-stat-icon ${card.color}`}>
              {card.icon}
            </div>

            <div className="dashboard-stat-info">
              <p>{card.title}</p>
              <h2>
                {loading ? '...' : card.value}
              </h2>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="dashboard-section">
        <h2>Quick Actions</h2>

        <div className="dashboard-actions-grid">

          <Link
            to="/admin/add-product"
            className="dashboard-action-card"
          >
            <FaPlus />
            <div>
              <h3>Add Product</h3>
              <p>Add new products to your store</p>
            </div>
          </Link>

          <Link
            to="/admin/manage-products"
            className="dashboard-action-card"
          >
            <FaList />
            <div>
              <h3>Manage Products</h3>
              <p>View, edit and delete products</p>
            </div>
          </Link>

          <Link
            to="/admin/orders"
            className="dashboard-action-card"
          >
            <FaClipboardList />
            <div>
              <h3>Manage Orders</h3>
              <p>View and update customer orders</p>
            </div>
          </Link>

        </div>
      </div>

      {/* Store Information */}
      <div className="dashboard-store-info">
        <h2>Store Information</h2>
        <p>
          Shopping Mart – Admin Control Panel
        </p>
        <p>
          Manage your products, customers and orders from one place.
        </p>
      </div>

    </div>
  );
}

export default AdminDashboard;

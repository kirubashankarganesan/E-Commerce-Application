
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';

function Profile() {
  const { token, logout, user: authUser } = useAuth();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      if (!token) {
        navigate('/login', { replace: true });
        return;
      }

      try {
        const response = await axios.get(
          'http://localhost:5000/api/profile',
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setUser({
          ...response.data.user,
          role: response.data.user.role || authUser?.role || 'user',
        });
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/login', { replace: true });
          return;
        }

        setError(
          err.response?.data?.message ||
          'Unable to load profile details.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token, navigate, logout, authUser]);

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="profile-page">
          <p>Loading profile...</p>
        </main>
        <Footer />
      </>
    );
  }

  const accountRole =
    user?.role?.toLowerCase() === 'admin'
      ? 'Administrator Account'
      : 'Customer Account';

  return (
    <>
      <Navbar />

      <main className="profile-page">
        <div className="profile-container">
          <div className="profile-heading">
            <h1>My Profile</h1>
            <p>Manage your personal account information.</p>
          </div>

          {error ? (
            <div className="profile-card">
              <p className="auth-error">{error}</p>
              <Link to="/" className="profile-back-link">
                Back to Home
              </Link>
            </div>
          ) : user ? (
            <div className="profile-card">
              <div className="profile-avatar">
                {user.name?.charAt(0).toUpperCase()}
              </div>

              <h2>{user.name}</h2>
              <p className="profile-subtitle">{accountRole}</p>

              <div className="profile-details">
                <div className="profile-detail-item">
                  <span>Full Name</span>
                  <strong>{user.name}</strong>
                </div>

                <div className="profile-detail-item">
                  <span>Email Address</span>
                  <strong>{user.email}</strong>
                </div>

                <div className="profile-detail-item">
                  <span>Account ID</span>
                  <strong>{user.id}</strong>
                </div>

                <div className="profile-detail-item">
                  <span>Account Role</span>
                  <strong>
                    {user.role?.toUpperCase()}
                  </strong>
                </div>
              </div>

              <Link to="/products" className="profile-shop-btn">
                Continue Shopping
              </Link>
            </div>
          ) : null}
        </div>
      </main>

      <Footer />
    </>
  );
}

export default Profile;


import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";

function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login, logout } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  const logoutAdminMessage = () => {
    logout();
    setError("This is an admin account. Please use Admin Login.");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const userData = await login(
        formData.email.trim(),
        formData.password
      );

      // Admin accounts cannot use customer login
      if (userData.role === "admin") {
        logoutAdminMessage();
        return;
      }

      const destination =
        location.state?.from?.pathname || "/";

      const pendingProduct =
        location.state?.from?.product;

      const pendingAction =
        location.state?.from?.action;

      if (
        pendingAction === "addToCart" &&
        pendingProduct
      ) {
        navigate(destination, {
          replace: true,
          state: {
            pendingProduct,
            autoAddToCart: true,
          },
        });
      } else {
        navigate(destination, { replace: true });
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Invalid email or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="auth-page">
        <form className="auth-form" onSubmit={handleSubmit}>
          <h1>Welcome Back</h1>

          <p>
            Login to continue shopping with Shopping Mart.
          </p>

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <label>Email Address</label>

          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />

          <label>Password</label>

          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            autoComplete="current-password"
            required
          />

          <label className="show-password">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
            />
            Show Password
          </label>

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>

          <p className="auth-switch">
            Don't have an account?{" "}
            <Link to="/register">Sign Up</Link>
          </p>

          <div className="admin-login-link">
            <span>Are you an administrator?</span>{" "}
            <Link to="/admin-login">Admin Login</Link>
          </div>
        </form>
      </main>

      <Footer />
    </>
  );
}

export default Login;

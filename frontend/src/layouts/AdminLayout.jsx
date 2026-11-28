
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FaTachometerAlt,
  FaBox,
  FaPlus,
  FaShoppingCart,
  FaSignOutAlt,
  FaStore
} from 'react-icons/fa';
import './AdminLayout.css';

function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <FaStore />
          <span>Shopping Mart</span>
        </div>

        <p className="admin-menu-title">ADMIN MENU</p>

        <nav className="admin-navigation">
          <NavLink to="/admin" end>
            <FaTachometerAlt />
            Dashboard
          </NavLink>

          <NavLink to="/admin/add-product">
            <FaPlus />
            Add Product
          </NavLink>

          <NavLink to="/admin/manage-products">
            <FaBox />
            Manage Products
          </NavLink>

          <NavLink to="/admin/orders">
            <FaShoppingCart />
            Orders
          </NavLink>
        </nav>

        <div className="admin-sidebar-bottom">
          <p>{user?.name || 'Administrator'}</p>

          <button onClick={handleLogout}>
            <FaSignOutAlt />
            Logout
          </button>
        </div>
      </aside>

      <main className="admin-main-content">
        <Outlet />
      </main>
    </div>
  );

}

export default AdminLayout;

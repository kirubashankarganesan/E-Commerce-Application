import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const { totalItems } = useCart();
  const { user, isAuthenticated, logout } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const closeMenu = () => setMenuOpen(false);

  // Scroll to the requested section after navigation.
  useEffect(() => {
    if (!location.hash) return;

    const sectionId = location.hash.substring(1);

    const scrollToSection = () => {
      const section = document.getElementById(sectionId);

      if (section) {
        section.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    };

    // Wait until the Home page has rendered.
    const timeoutId = setTimeout(scrollToSection, 100);

    return () => clearTimeout(timeoutId);
  }, [location.pathname, location.hash]);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/login");
  };

  const userInitial = user?.name?.charAt(0).toUpperCase() || "U";

  const handleSectionNavigation = (section) => {
    closeMenu();
    navigate(`/#${section}`);
  };

  return (
    <header className="navbar">
      <Link to="/" className="navbar-logo" onClick={closeMenu}>
        Shopping <span>Mart</span>
      </Link>

      <nav className={`nav-links ${menuOpen ? "active" : ""}`}>
        <Link to="/" onClick={closeMenu}>
          Home
        </Link>

        <button
          type="button"
          onClick={() => handleSectionNavigation("categories")}
        >
          Categories
        </button>

        <Link to="/products" onClick={closeMenu}>
          Products
        </Link>

        <Link to="/order-history">My Orders</Link>

        <button type="button" onClick={() => handleSectionNavigation("footer")}>
          Contact
        </button>
      </nav>

      <div className="nav-actions">
        {!isAuthenticated ? (
          <>
            <Link to="/login" className="nav-login" onClick={closeMenu}>
              Login
            </Link>

            <Link to="/register" className="nav-register" onClick={closeMenu}>
              Sign Up
            </Link>
          </>
        ) : (
          <div className="nav-user">
            <Link to="/profile" className="nav-profile" onClick={closeMenu}>
              <span className="nav-user-avatar">{userInitial}</span>

              <span className="nav-user-name">
                {user?.name || "My Account"}
              </span>
            </Link>

            <button type="button" className="nav-logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}

        <Link
          to="/cart"
          className="nav-cart"
          aria-label={`Shopping cart with ${totalItems} items`}
          onClick={closeMenu}
        >
          <span>🛒</span>

          {totalItems > 0 && <span className="cart-count">{totalItems}</span>}
        </Link>
      </div>

      <button
        className="menu-toggle"
        type="button"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation"
        aria-expanded={menuOpen}
      >
        ☰
      </button>
    </header>
  );
}

export default Navbar;

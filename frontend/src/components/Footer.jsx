
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer" id="footer">
      <div className="footer-content">

        <div className="footer-brand">
          <h2>
            Smart <span>Shopping Mart</span>
          </h2>

          <p>
            Making online shopping simple, convenient
            and enjoyable for everyone.
          </p>
        </div>

        <div className="footer-column">
          <h3>Quick Links</h3>
          <Link to="/#home">Home</Link>
          <Link to="/#categories">Categories</Link>
          <Link to="/#products">Products</Link>
        </div>

        <div className="footer-column">
          <h3>Customer Service</h3>
          <Link to="/profile">My Account</Link>
          <Link to="/cart">Shopping Cart</Link>
          <Link to="/#footer">Contact Us</Link>
        </div>

        <div className="footer-column">
          <h3>Contact Information</h3>
          <p>support@shoppingmart</p>
          <p>+91 9600362841</p>
          <p>Coimbatore, Tamil Nadu</p>
        </div>

      </div>

      <div className="footer-bottom">
        © 2026 Shopping Mart. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;

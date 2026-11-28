
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

function MyOrders() {
  const { cartItems, totalItems, totalPrice, clearCart } = useCart();
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [deliveryDetails, setDeliveryDetails] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [processing, setProcessing] = useState(false);
  const [successOrder, setSuccessOrder] = useState(null);
  const [error, setError] = useState("");

  // Handle delivery form changes
  const handleChange = (e) => {
    setDeliveryDetails({
      ...deliveryDetails,
      [e.target.name]: e.target.value,
    });
  };

  // Place order and save details in MySQL
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user?.id || !token) {
      setError("Please login before placing your order.");
      return;
    }

    if (cartItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    try {
      setError("");
      setProcessing(true);

      // Send order details to backend API
      const response = await axios.post(
        "https://e-commerce-application-ee05.onrender.com/api/orders",
        {
          items: cartItems,
          deliveryDetails: {
            name: deliveryDetails.name,
            email: deliveryDetails.email,
            phone: deliveryDetails.phone,
            address: deliveryDetails.address,
            city: deliveryDetails.city,
            state: deliveryDetails.state,
            pincode: deliveryDetails.pincode,
          },
          paymentMethod: paymentMethod,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data.success) {
        const savedOrder = response.data.order;

        // Prepare order details for success popup
        const order = {
          orderId: savedOrder.orderId,
          userId: savedOrder.userId,
          totalItems: savedOrder.totalItems,
          totalPrice: savedOrder.totalAmount,
          paymentMethod: savedOrder.paymentMethod,
          paymentStatus: savedOrder.paymentStatus,
          orderStatus: savedOrder.orderStatus,
          transactionReference: savedOrder.transactionReference,
        };

        // Clear cart only after successful database save
        clearCart();

        // Display success popup
        setSuccessOrder(order);
      } else {
        setError(response.data.message || "Unable to place your order.");
      }
    } catch (err) {
      console.error("Order processing failed:", err);

      setError(
        err.response?.data?.message ||
          "Unable to place your order. Please try again."
      );
    } finally {
      setProcessing(false);
    }
  };

  // Empty cart screen
  if (cartItems.length === 0 && !successOrder) {
    return (
      <>
        <Navbar />

        <main className="checkout-page">
          <div className="empty-cart">
            <h2>No products to checkout</h2>
            <p>Please add products to your cart first.</p>

            <button
              type="button"
              className="primary-btn"
              onClick={() => navigate("/products")}
            >
              Continue Shopping
            </button>
          </div>
        </main>

        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="checkout-page">
        <div className="checkout-heading">
          <span className="section-label">SHOPPING MART</span>

          <h1>Checkout</h1>

          <p>Complete your delivery and payment details.</p>
        </div>

        <form className="checkout-layout" onSubmit={handleSubmit}>
          <div className="checkout-left">
            {/* Delivery Information */}
            <section className="checkout-card">
              <h2>1. Delivery Information</h2>

              <p className="checkout-description">
                Enter your details to receive your order.
              </p>

              <p className="required-note">
                <span className="required-mark">*</span> Required fields are
                mandatory.
              </p>

              <div className="checkout-form-grid">
                <div className="checkout-field">
                  <label htmlFor="name">
                    Full Name <span className="required-mark">*</span>
                  </label>

                  <input
                    type="text"
                    id="name"
                    name="name"
                    placeholder="Enter your full name"
                    value={deliveryDetails.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="email">
                    Email Address <span className="required-mark">*</span>
                  </label>

                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="Enter your email"
                    value={deliveryDetails.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="phone">
                    Mobile Number <span className="required-mark">*</span>
                  </label>

                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    placeholder="Enter your mobile number"
                    value={deliveryDetails.phone}
                    onChange={handleChange}
                    pattern="[0-9]{10}"
                    maxLength="10"
                    required
                  />
                </div>

                <div className="checkout-field full-width">
                  <label htmlFor="address">
                    Full Address <span className="required-mark">*</span>
                  </label>

                  <textarea
                    id="address"
                    name="address"
                    placeholder="House number, street name, area"
                    value={deliveryDetails.address}
                    onChange={handleChange}
                    rows="3"
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="city">
                    City <span className="required-mark">*</span>
                  </label>

                  <input
                    type="text"
                    id="city"
                    name="city"
                    placeholder="Enter city"
                    value={deliveryDetails.city}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="state">
                    State <span className="required-mark">*</span>
                  </label>

                  <input
                    type="text"
                    id="state"
                    name="state"
                    placeholder="Enter state"
                    value={deliveryDetails.state}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="pincode">
                    PIN Code <span className="required-mark">*</span>
                  </label>

                  <input
                    type="text"
                    id="pincode"
                    name="pincode"
                    placeholder="Enter 6-digit PIN code"
                    value={deliveryDetails.pincode}
                    onChange={handleChange}
                    pattern="[0-9]{6}"
                    maxLength="6"
                    required
                  />
                </div>
              </div>
            </section>

            {/* Payment Method */}
            <section className="checkout-card">
              <h2>
                2. Select Payment Method{" "}
                <span className="required-mark">*</span>
              </h2>

              <p className="checkout-description">
                Choose your preferred payment option.
              </p>

              <p className="required-note">
                <span className="required-mark">*</span> Please select one
                payment method.
              </p>

              <div className="payment-options">
                {[
                  {
                    value: "UPI",
                    icon: "📱",
                    title: "UPI",
                    description: "Google Pay, PhonePe, Paytm",
                  },
                  {
                    value: "COD",
                    icon: "💵",
                    title: "Cash on Delivery",
                    description: "Pay when your order arrives",
                  },
                  {
                    value: "Net Banking",
                    icon: "🏦",
                    title: "Net Banking",
                    description: "Pay through your bank",
                  },
                  {
                    value: "Card",
                    icon: "💳",
                    title: "Debit / Credit Card",
                    description: "Visa, Mastercard and RuPay",
                  },
                ].map((method) => (
                  <label
                    key={method.value}
                    className={`payment-option ${
                      paymentMethod === method.value ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.value}
                      checked={paymentMethod === method.value}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      required
                    />

                    <span className="payment-icon">{method.icon}</span>

                    <span>
                      <strong>{method.title}</strong>
                      <small>{method.description}</small>
                    </span>
                  </label>
                ))}
              </div>

              <p className="demo-payment-note">
                This is a dummy payment system for project demonstration. No
                real money will be transferred.
              </p>
            </section>
          </div>

          {/* Order Summary */}
          <aside className="checkout-summary">
            <h2>3. Order Summary</h2>

            <p className="checkout-description">
              Review your selected products.
            </p>

            <div className="checkout-products">
              {cartItems.map((item) => (
                <div className="checkout-product" key={item.id}>
                  <img src={item.image} alt={item.name} />

                  <div className="checkout-product-info">
                    <h4>{item.name}</h4>

                    <p>Quantity: {item.quantity}</p>

                    <strong>
                      ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                    </strong>
                  </div>
                </div>
              ))}
            </div>

            <div className="checkout-total-details">
              <div className="summary-row">
                <span>Total Items</span>
                <span>{totalItems}</span>
              </div>

              <div className="summary-row">
                <span>Subtotal</span>
                <span>₹{totalPrice.toLocaleString("en-IN")}</span>
              </div>

              <div className="summary-row">
                <span>Delivery Charges</span>
                <strong className="free-delivery">FREE</strong>
              </div>

              <div className="summary-row grand-total">
                <strong>Total Amount</strong>
                <strong>₹{totalPrice.toLocaleString("en-IN")}</strong>
              </div>
            </div>

            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="checkout-payment-btn"
              disabled={processing}
            >
              {processing ? "Processing Order..." : "Make Payment →"}
            </button>

            <p className="checkout-secure-note">
              🔒 Secure Demo Checkout
            </p>
          </aside>
        </form>
      </main>

      {/* PAYMENT SUCCESS POPUP */}
      {successOrder && (
        <div className="payment-modal-overlay">
          <div
            className="payment-success-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-success-title"
          >
            <div className="payment-success-icon">✓</div>

            <h2 id="payment-success-title">
              {successOrder.paymentMethod === "COD"
                ? "Order Placed Successfully!"
                : "Payment Successful!"}
            </h2>

            <p>Your order has been placed successfully.</p>

            <div className="success-order-details">
              <div>
                <span>Order ID</span>
                <strong>{successOrder.orderId}</strong>
              </div>

              <div>
                <span>Total Amount</span>
                <strong>
                  ₹{successOrder.totalPrice.toLocaleString("en-IN")}
                </strong>
              </div>

              <div>
                <span>Payment Method</span>
                <strong>{successOrder.paymentMethod}</strong>
              </div>

              <div>
                <span>Payment Status</span>
                <strong>{successOrder.paymentStatus}</strong>
              </div>
            </div>

            <p className="success-thank-you">
              Thank you for shopping with Shopping Mart!
            </p>

            <button
              type="button"
              className="payment-done-btn"
              onClick={() => {
                setSuccessOrder(null);
                navigate("/order-history", { replace: true });
              }}
            >
              Done
            </button>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}

export default MyOrders;

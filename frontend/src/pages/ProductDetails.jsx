
import { useEffect, useRef, useState } from "react";
import {
  useParams,
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

function ProductDetails() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const { addToCart, cartItems } = useCart();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const handledPendingAdd = useRef(false);

  // Fetch selected product from the database
  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError("");
      setProduct(null);
      handledPendingAdd.current = false;

      try {
        const response = await fetch(
          "http://localhost:5000/api/products"
        );

        if (!response.ok) {
          throw new Error("Unable to fetch products.");
        }

        const data = await response.json();

        const selectedProduct = (data.products || []).find(
          (item) => Number(item.id) === Number(id)
        );

        if (!selectedProduct) {
          setError("Product not found.");
          return;
        }

        setProduct({
          ...selectedProduct,
          category: selectedProduct.category_name,
          oldPrice: Number(selectedProduct.old_price || 0),
          price: Number(selectedProduct.price),
          rating: Number(selectedProduct.rating || 0),
          quantity: Number(selectedProduct.quantity || 0),
          image: selectedProduct.image?.startsWith("http")
            ? selectedProduct.image
            : `http://localhost:5000${selectedProduct.image || ""}`,
        });
      } catch (err) {
        setError("Unable to load product details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // Automatically add product after login
  useEffect(() => {
    const pendingProduct = location.state?.pendingProduct;
    const autoAddToCart = location.state?.autoAddToCart;

    if (
      isAuthenticated &&
      autoAddToCart &&
      pendingProduct &&
      product &&
      Number(pendingProduct.id) === Number(id) &&
      !handledPendingAdd.current
    ) {
      handledPendingAdd.current = true;

      const added = addToCart(product);

      if (added) {
        alert(`${product.name} added to cart!`);

        navigate("/cart", {
          replace: true,
          state: null,
        });
      }
    }
  }, [
    isAuthenticated,
    location.state,
    product,
    id,
    addToCart,
    navigate,
  ]);

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      navigate("/login", {
        state: {
          from: {
            pathname: `/product/${product.id}`,
            product: product,
            action: "addToCart",
          },
        },
      });

      return;
    }

    if (product.quantity <= 0) {
      alert("This product is currently out of stock.");
      return;
    }

    const existingItem = cartItems.find(
      (item) => Number(item.id) === Number(product.id)
    );

    const added = addToCart(product);

    if (added) {
      if (existingItem) {
        alert(`${product.name} is already in your cart! Quantity updated.`);
      } else {
        alert(`${product.name} added to cart!`);
      }
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="product-not-found">
          <h2>Loading product details...</h2>
        </main>
        <Footer />
      </>
    );
  }

  if (error || !product) {
    return (
      <>
        <Navbar />
        <main className="product-not-found">
          <h2>{error || "Product Not Found"}</h2>
          <Link to="/products" className="primary-btn">
            Back to Products
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="product-details-page">
        <Link to="/products" className="back-link">
          ← Back to Products
        </Link>

        <div className="product-details-container">
          <div className="product-details-image">
            <img src={product.image} alt={product.name} />
          </div>

          <div className="product-details-info">
            <span className="product-category">
              {product.category}
            </span>

            <h1>{product.name}</h1>

            <div className="product-rating">
              <span>★</span> {product.rating} / 5
            </div>

            <div className="product-details-price">
              <strong>
                ₹{product.price.toLocaleString("en-IN")}
              </strong>

              {product.oldPrice > 0 && (
                <del>
                  ₹{product.oldPrice.toLocaleString("en-IN")}
                </del>
              )}
            </div>

            <p className="product-description">
              {product.description}
            </p>

            <p>
              <strong>Available Stock:</strong>{" "}
              {product.quantity}
            </p>

            <button
              className="add-cart-btn"
              type="button"
              onClick={handleAddToCart}
              disabled={product.quantity <= 0}
            >
              {product.quantity > 0
                ? "Add to Cart +"
                : "Out of Stock"}
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default ProductDetails;

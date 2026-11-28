
import { Link, useNavigate } from 'react-router-dom';

import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

function ProductCard({ product }) {
  const { addToCart, cartItems } = useCart();
  const { isAuthenticated } = useAuth();

  const navigate = useNavigate();

 
const handleAddToCart = (e) => {
  e.preventDefault();

  // Redirect guest users to Login
  if (!isAuthenticated) {
    navigate('/login', {
      state: {
        from: {
          pathname: `/product/${product.id}`,
          product: product,
          action: 'addToCart',
        },
      },
    });

    return;
  }

  // Add product or increase its quantity
  addToCart(product);
};


  return (
    <article className="product-card">
      <Link
        to={`/product/${product.id}`}
        className="product-card-link"
      >
        <div className="product-image-wrapper">
          <img
            src={product.image}
            alt={product.name}
          />

          <span className="product-tag">
            {product.tag}
          </span>
        </div>

        <div className="product-info">
          <span className="product-category">
            {product.category}
          </span>

          <h3>{product.name}</h3>

          <div className="product-rating">
            <span>★</span> {product.rating}
          </div>

          <div className="product-price">
            <strong>
              ₹{product.price.toLocaleString('en-IN')}
            </strong>

            <del>
              ₹{product.oldPrice.toLocaleString('en-IN')}
            </del>
          </div>
        </div>
      </Link>

      <button
        className="add-cart-btn"
        type="button"
        onClick={handleAddToCart}
      >
        Add to Cart +
      </button>
    </article>
  );
}

export default ProductCard;

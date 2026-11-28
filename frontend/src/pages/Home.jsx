
import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import ProductCard from '../components/ProductCard';
import Footer from '../components/Footer';
import { Link } from 'react-router-dom';

import watchBanner from '../assets/watch-banner.png';
import fashionBanner from '../assets/fashion-banner.png';
import mobileBanner from '../assets/mobile-banner.png';

import fashionImage from '../assets/fashion.jpg';
import electronicsImage from '../assets/electronics.jpg';
import accessoriesImage from '../assets/accessories.jpg';
import homeImage from '../assets/home-living.jpg';

const API_URL = 'http://localhost:5000';

const categories = [
  {
    id: 1,
    name: 'Fashion',
    description: 'Explore latest styles',
    image: fashionImage,
  },
  {
    id: 2,
    name: 'Electronics',
    description: 'Technology products',
    image: electronicsImage,
  },
  {
    id: 3,
    name: 'Accessories',
    description: 'Complete your look',
    image: accessoriesImage,
  },
  {
    id: 4,
    name: 'Home & Living',
    description: 'Make home beautiful',
    image: homeImage,
  },
];

const slides = [
  {
    id: 1,
    label: 'TIMELESS COLLECTION',
    title: 'Make Every Second',
    highlight: 'Stylish.',
    description:
      'Discover elegant watches that bring together timeless design and everyday comfort.',
    buttonText: 'Shop Watches',
    image: watchBanner,
    alt: 'Classic wrist watch',
    link: '#categories',
  },
  {
    id: 2,
    label: 'NEW FASHION ARRIVALS',
    title: 'Discover Your',
    highlight: 'Style.',
    description:
      'Refresh your wardrobe with styles made for every moment and every occasion.',
    buttonText: 'Explore Fashion',
    image: fashionBanner,
    alt: 'Fashion clothing collection',
    link: '#categories',
  },
  {
    id: 3,
    label: 'SMARTER EVERYDAY',
    title: 'Upgrade Your',
    highlight: 'Technology.',
    description:
      'Explore the latest mobile phones and make every connection more powerful.',
    buttonText: 'Shop Mobiles',
    image: mobileBanner,
    alt: 'Modern smartphone',
    link: '#categories',
  },
];

function Home() {
  const [activeSlide, setActiveSlide] = useState(0);

  // Featured products from database
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productError, setProductError] = useState('');

  // Fetch products from backend
  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        setLoadingProducts(true);
        setProductError('');

        const response = await fetch(`${API_URL}/api/products`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || 'Unable to fetch featured products.'
          );
        }

        // Show the latest four products
        setProducts((data.products || []).slice(0, 4));

      } catch (error) {
        console.error('Featured products error:', error);
        setProductError(error.message);
      } finally {
        setLoadingProducts(false);
      }
    };

    fetchFeaturedProducts();
  }, []);

  const showNextSlide = () => {
    setActiveSlide((current) => (current + 1) % slides.length);
  };

  const showPreviousSlide = () => {
    setActiveSlide((current) =>
      current === 0 ? slides.length - 1 : current - 1
    );
  };

  useEffect(() => {
    const slideTimer = setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 5000);

    return () => clearInterval(slideTimer);
  }, []);

  return (
    <>
      <Navbar />

      <main>
        {/* Hero Carousel */}
        <section
          className="hero-carousel"
          id="home"
          aria-label="Featured collections"
        >
          {slides.map((slide, index) => (
            <div
              className={`hero-slide ${activeSlide === index ? 'active' : ''}`}
              key={slide.id}
              aria-hidden={activeSlide !== index}
            >
              <img
                className="hero-slide-image"
                src={slide.image}
                alt={slide.alt}
              />

              <div className="hero-slide-overlay">
                <div className="hero-slide-content">
                  <span className="hero-label">{slide.label}</span>

                  <h1>
                    {slide.title}
                    <br />
                    <span>{slide.highlight}</span>
                  </h1>

                  <p>{slide.description}</p>

                  <a href={slide.link} className="primary-btn">
                    {slide.buttonText} →
                  </a>
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            className="carousel-arrow carousel-previous"
            onClick={showPreviousSlide}
            aria-label="Previous slide"
          >
            &#10094;
          </button>

          <button
            type="button"
            className="carousel-arrow carousel-next"
            onClick={showNextSlide}
            aria-label="Next slide"
          >
            &#10095;
          </button>

          <div className="carousel-dots" aria-label="Choose a slide">
            {slides.map((slide, index) => (
              <button
                type="button"
                key={slide.id}
                className={`carousel-dot ${activeSlide === index ? 'active' : ''}`}
                onClick={() => setActiveSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={activeSlide === index ? 'true' : undefined}
              />
            ))}
          </div>
        </section>

        {/* Categories Section */}
        <section className="categories section-container" id="categories">
          <div className="section-heading">
            <span className="section-label">OUR COLLECTION</span>
            <h2>Shop By Category</h2>
            <p>Explore our wide range of carefully selected products.</p>
          </div>

          <div className="category-grid">
            {categories.map((category) => (
              <Link
                to={`/products?category=${encodeURIComponent(category.name)}`}
                className="category-card"
                key={category.id}
              >
                <div className="category-image">
                  <img src={category.image} alt={category.name} />
                </div>

                <div className="category-content">
                  <h3>{category.name}</h3>
                  <p>{category.description}</p>
                  <span className="category-arrow">→</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Featured Products - Database Connected */}
        <section className="products" id="products">
          <div className="section-heading">
            <span className="section-label">HANDPICKED FOR YOU</span>
            <h2>Featured Products</h2>
            <p>Discover our most popular products and latest collections.</p>
          </div>

          <div className="product-grid">
            {loadingProducts ? (
              <p className="no-products">Loading featured products...</p>
            ) : productError ? (
              <p className="no-products">{productError}</p>
            ) : products.length > 0 ? (
              products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={{
                    ...product,
                    category: product.category_name,
                    oldPrice: product.old_price,
                    image: product.image?.startsWith('http')
                      ? product.image
                      : `${API_URL}${product.image || ''}`
                  }}
                />
              ))
            ) : (
              <p className="no-products">
                No featured products available.
              </p>
            )}
          </div>

          <div className="view-all-wrapper">
            <Link to="/products" className="view-all-btn">
              View All Products →
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Home;

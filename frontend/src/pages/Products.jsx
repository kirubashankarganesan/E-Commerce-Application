
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import Navbar from '../components/Navbar';
import ProductCard from '../components/ProductCard';
import Footer from '../components/Footer';

const API_URL = 'http://localhost:5000';

function Products() {
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategory = searchParams.get('category') || 'All';

  // Fetch products and categories from backend
  useEffect(() => {
    const fetchProductsAndCategories = async () => {
      try {
        setLoading(true);
        setError('');

        const [productResponse, categoryResponse] = await Promise.all([
          fetch(`${API_URL}/api/products`),
          fetch(`${API_URL}/api/categories`)
        ]);

        const productData = await productResponse.json();
        const categoryData = await categoryResponse.json();

        if (!productResponse.ok || !productData.success) {
          throw new Error(
            productData.message || 'Unable to fetch products.'
          );
        }

        if (!categoryResponse.ok || !categoryData.success) {
          throw new Error(
            categoryData.message || 'Unable to fetch categories.'
          );
        }

        setProducts(productData.products || []);
        setCategories(categoryData.categories || []);

      } catch (err) {
        console.error('Product fetching error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProductsAndCategories();
  }, []);

  // Handle category selection
  const handleCategoryChange = (e) => {
    const category = e.target.value;

    if (category === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category });
    }
  };

  // Filter products based on search and category
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All' ||
      product.category_name === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <>
      <Navbar />

      <main className="products-page">

        {/* Page Heading */}
        <div className="products-page-heading">
          <span className="section-label">
            OUR COLLECTION
          </span>

          <h1>All Products</h1>

          <p>
            Explore our collection and find your favourites.
          </p>
        </div>

        {/* Search and Category Filter */}
        <div className="products-toolbar">
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={selectedCategory}
            onChange={handleCategoryChange}
          >
            <option value="All">All Categories</option>

            {categories.map((category) => (
              <option key={category.id} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {/* Product Listing */}
        <div className="product-grid">

          {loading ? (
            <p className="no-products">Loading products...</p>

          ) : error ? (
            <p className="no-products">{error}</p>

          ) : filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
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
              No products found.
            </p>
          )}

        </div>

      </main>

      <Footer />
    </>
  );
}

export default Products;

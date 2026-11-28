
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './AddProduct.css';

function AddProduct() {
  const { token } = useAuth();

  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [formData, setFormData] = useState({
    name: '',
    category_id: '',
    description: '',
    price: '',
    old_price: '',
    quantity: '',
    rating: '0'
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Fetch categories from MySQL
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get(
          'http://localhost:5000/api/categories'
        );

        setCategories(response.data.categories || []);
      } catch (err) {
        setError('Unable to load product categories.');
      } finally {
        setCategoriesLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Only JPG, PNG and WEBP images are allowed.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be below 5 MB.');
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
    setError('');
  };

  // Submit product
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const data = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

      if (image) {
        data.append('image', image);
      }

      const response = await axios.post(
        'http://localhost:5000/api/admin/products',
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage(response.data.message || 'Product added successfully!');

      setFormData({
        name: '',
        category_id: '',
        description: '',
        price: '',
        old_price: '',
        quantity: '',
        rating: '0'
      });

      setImage(null);
      setPreview('');

      e.target.reset();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to add product.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-product-page">

      <div className="add-product-header">
        <h2>Add New Product</h2>
        <p>Add products to Shopping Mart</p>
      </div>

      <form
        className="add-product-form"
        onSubmit={handleSubmit}
      >

        {message && (
          <div className="product-success">{message}</div>
        )}

        {error && (
          <div className="product-error">{error}</div>
        )}

        <div className="add-product-grid">

          <div className="form-group">
            <label>Product Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter product name"
              required
            />
          </div>

          <div className="form-group">
            <label>Category *</label>

            <select
              name="category_id"
              value={formData.category_id}
              onChange={handleChange}
              required
              disabled={categoriesLoading}
            >
              <option value="">
                {categoriesLoading
                  ? 'Loading categories...'
                  : 'Select Category'}
              </option>

              {categories.map((category) => (
                <option
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group full-width">
            <label>Product Image *</label>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              required
            />

            {preview && (
              <img
                src={preview}
                alt="Product Preview"
                className="product-image-preview"
              />
            )}
          </div>

          <div className="form-group full-width">
            <label>Description *</label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter product description"
              rows="4"
              required
            />
          </div>

          <div className="form-group">
            <label>Price (₹) *</label>

            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              min="0.01"
              step="0.01"
              placeholder="Enter price"
              required
            />
          </div>

          <div className="form-group">
            <label>Old Price (₹)</label>

            <input
              type="number"
              name="old_price"
              value={formData.old_price}
              onChange={handleChange}
              min="0"
              step="0.01"
              placeholder="Enter old price"
            />
          </div>

          <div className="form-group">
            <label>Stock Quantity *</label>

            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              min="0"
              step="1"
              placeholder="Enter stock quantity"
              required
            />
          </div>

          <div className="form-group">
            <label>Rating</label>

            <input
              type="number"
              name="rating"
              value={formData.rating}
              onChange={handleChange}
              min="0"
              max="5"
              step="0.1"
            />
          </div>

        </div>

        <button
          type="submit"
          className="add-product-btn"
          disabled={loading || categoriesLoading}
        >
          {loading ? 'Adding Product...' : 'Add Product'}
        </button>

      </form>
    </div>
  );
}

export default AddProduct;

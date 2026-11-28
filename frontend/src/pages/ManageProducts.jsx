
import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './ManageProducts.css';
const API_URL = 'http://localhost:5000';

function ManageProducts() {
  const { token } = useAuth();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(false);

  // Fetch all products
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await axios.get(
        `${API_URL}/api/admin/products`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setProducts(response.data.products || []);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to fetch products.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchProducts();
    }
  }, [token]);

  // Search products
  const filteredProducts = products.filter((product) =>
    product.name?.toLowerCase().includes(search.toLowerCase()) ||
    product.category_name?.toLowerCase().includes(search.toLowerCase())
  );

  // Delete product
  const handleDelete = async (productId) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this product?'
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(
        `${API_URL}/api/admin/products/${productId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setProducts((current) =>
        current.filter((product) => product.id !== productId)
      );

      setMessage('Product deleted successfully!');
      setError('');

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to delete product.'
      );
    }
  };

  // Open edit form
  const handleEdit = (product) => {
    setEditingProduct({
      id: product.id,
      category_id: product.category_id,
      name: product.name || '',
      description: product.description || '',
      price: product.price ?? '',
      old_price: product.old_price ?? '',
      quantity: product.quantity ?? 0,
      rating: product.rating ?? 0,
      image: product.image || ''
    });

    setMessage('');
    setError('');
  };

  // Update form values
  const handleEditChange = (e) => {
    setEditingProduct({
      ...editingProduct,
      [e.target.name]: e.target.value
    });
  };

  // Save edited product
  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError('');
      setMessage('');

      const response = await axios.put(
        `${API_URL}/api/admin/products/${editingProduct.id}`,
        {
          category_id: editingProduct.category_id,
          name: editingProduct.name,
          description: editingProduct.description,
          image: editingProduct.image,
          price: editingProduct.price,
          old_price: editingProduct.old_price,
          quantity: editingProduct.quantity,
          rating: editingProduct.rating
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage(
        response.data.message || 'Product updated successfully!'
      );

      setEditingProduct(null);
      await fetchProducts();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update product.'
      );
    } finally {
      setSaving(false);
    }
  };

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString('en-IN')}`;

  return (
    <div className="manage-products-page">

      <div className="manage-products-header">
        <div>
          <h2>Manage Products</h2>
          <p>View and manage your store products.</p>
        </div>

        <Link
          to="/admin/add-product"
          className="manage-add-btn"
        >
          + Add Product
        </Link>
      </div>

      <div className="manage-products-summary">
        <h3>Total Products: {products.length}</h3>

        <input
          type="text"
          placeholder="Search by product name or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="manage-search"
        />
      </div>

      {message && (
        <div className="manage-success">{message}</div>
      )}

      {error && (
        <div className="manage-error">{error}</div>
      )}

      {loading ? (
        <p>Loading products...</p>
      ) : filteredProducts.length === 0 ? (
        <div className="manage-empty">
          <h3>No products found</h3>
          <p>Add a product or try another search.</p>
        </div>
      ) : (

        <div className="manage-table-wrapper">
          <table className="manage-products-table">

            <thead>
              <tr>
                <th>Image</th>
                <th>Product Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Old Price</th>
                <th>Stock</th>
                <th>Rating</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => (

                <tr key={product.id}>

                  <td>
                    {product.image ? (
                      <img
                        src={
                          product.image.startsWith('http')
                            ? product.image
                            : `${API_URL}${product.image}`
                        }
                        alt={product.name}
                        className="manage-product-image"
                      />
                    ) : (
                      <span>No image</span>
                    )}
                  </td>

                  <td>{product.name}</td>

                  <td>{product.category_name || 'N/A'}</td>

                  <td>{formatPrice(product.price)}</td>

                  <td>
                    {product.old_price
                      ? formatPrice(product.old_price)
                      : '-'}
                  </td>

                  <td>
                    <span className={
                      Number(product.quantity) > 0
                        ? 'stock-available'
                        : 'stock-out'
                    }>
                      {product.quantity}
                    </span>
                  </td>

                  <td>⭐ {product.rating || 0}</td>

                  <td>
                    <div className="manage-actions">

                      <button
                        type="button"
                        className="manage-edit-btn"
                        onClick={() => handleEdit(product)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="manage-delete-btn"
                        onClick={() => handleDelete(product.id)}
                      >
                        Delete
                      </button>

                    </div>
                  </td>

                </tr>
              ))}
            </tbody>

          </table>
        </div>
      )}

      {/* Edit Product Form */}
      {editingProduct && (

        <div className="edit-product-overlay">

          <form
            className="edit-product-form"
            onSubmit={handleUpdate}
          >

            <h2>Edit Product</h2>

            <label>Product Name</label>
            <input
              type="text"
              name="name"
              value={editingProduct.name}
              onChange={handleEditChange}
              required
            />

            <label>Description</label>
            <textarea
              name="description"
              value={editingProduct.description}
              onChange={handleEditChange}
              rows="3"
              required
            />

            <label>Price (₹)</label>
            <input
              type="number"
              name="price"
              min="0.01"
              step="0.01"
              value={editingProduct.price}
              onChange={handleEditChange}
              required
            />

            <label>Old Price (₹)</label>
            <input
              type="number"
              name="old_price"
              min="0"
              step="0.01"
              value={editingProduct.old_price}
              onChange={handleEditChange}
            />

            <label>Stock Quantity</label>
            <input
              type="number"
              name="quantity"
              min="0"
              step="1"
              value={editingProduct.quantity}
              onChange={handleEditChange}
              required
            />

            <label>Rating</label>
            <input
              type="number"
              name="rating"
              min="0"
              max="5"
              step="0.1"
              value={editingProduct.rating}
              onChange={handleEditChange}
            />

            <div className="edit-product-actions">

              <button
                type="submit"
                disabled={saving}
                className="manage-edit-btn"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

              <button
                type="button"
                className="manage-cancel-btn"
                onClick={() => setEditingProduct(null)}
              >
                Cancel
              </button>

            </div>

          </form>

        </div>
      )}

    </div>
  );
}

export default ManageProducts;

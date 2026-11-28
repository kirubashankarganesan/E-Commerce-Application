
const db = require('../config/db');

// ==========================================
// 1. GET ALL PRODUCTS
// ==========================================
const getAllProducts = async (req, res) => {
  try {
    const [products] = await db.execute(
      `SELECT
        p.*,
        c.name AS category_name
       FROM products p
       JOIN categories c ON p.category_id = c.id
       ORDER BY p.created_at DESC`
    );

    res.status(200).json({
      success: true,
      count: products.length,
      products
    });

  } catch (error) {
    console.error('Get products error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve products.'
    });
  }
};


// ==========================================
// 2. ADD NEW PRODUCT
// ==========================================

const addProduct = async (req, res) => {
  try {
    const {
      category_id,
      name,
      description,
      price,
      old_price,
      quantity,
      rating
    } = req.body;

    // Validate required fields
    if (
      !category_id ||
      !name ||
      !description ||
      price === undefined ||
      quantity === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required product details.'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a product image.'
      });
    }

    // Validate category
    const [categories] = await db.query(
      'SELECT id FROM categories WHERE id = ?',
      [category_id]
    );

    if (categories.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product category.'
      });
    }

    // Validate numeric values
    const productPrice = Number(price);
    const productQuantity = Number(quantity);
    const productRating = Number(rating || 0);
    const productOldPrice =
      old_price === '' || old_price === undefined
        ? null
        : Number(old_price);

    if (
      !Number.isFinite(productPrice) ||
      productPrice <= 0 ||
      !Number.isInteger(productQuantity) ||
      productQuantity < 0 ||
      !Number.isFinite(productRating) ||
      productRating < 0 ||
      productRating > 5 ||
      (productOldPrice !== null &&
        (!Number.isFinite(productOldPrice) || productOldPrice < 0))
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please enter valid price, stock and rating values.'
      });
    }

    // Store the uploaded image path
    const imagePath = `/uploads/products/${req.file.filename}`;

    // Insert product into MySQL
    const [result] = await db.query(
      `INSERT INTO products
       (category_id, name, description, image, price, old_price, quantity, rating)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        category_id,
        name.trim(),
        description.trim(),
        imagePath,
        productPrice,
        productOldPrice,
        productQuantity,
        productRating
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Product added successfully!',
      productId: result.insertId,
      image: imagePath
    });

  } catch (error) {
    console.error('Add product error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to add product.'
    });
  }
};



// ==========================================
// 3. UPDATE PRODUCT
// ==========================================
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      category_id,
      name,
      description,
      image,
      price,
      old_price,
      quantity,
      rating
    } = req.body;

    if (
      !category_id ||
      !name?.trim() ||
      price === undefined ||
      quantity === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required product details.'
      });
    }

    const productPrice = Number(price);
    const stock = Number(quantity);
    const productRating = Number(rating ?? 0);
    const oldPrice = old_price === '' || old_price == null
      ? null
      : Number(old_price);

    if (
      !Number.isFinite(productPrice) ||
      productPrice < 0 ||
      !Number.isInteger(stock) ||
      stock < 0 ||
      !Number.isFinite(productRating) ||
      productRating < 0 ||
      productRating > 5 ||
      (oldPrice !== null &&
        (!Number.isFinite(oldPrice) || oldPrice < 0))
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please enter valid product values.'
      });
    }

    const [existingProducts] = await db.execute(
      'SELECT id FROM products WHERE id = ?',
      [id]
    );

    if (existingProducts.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    const [categories] = await db.execute(
      'SELECT id FROM categories WHERE id = ?',
      [category_id]
    );

    if (categories.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Selected category does not exist.'
      });
    }

    await db.execute(
      `UPDATE products
       SET category_id = ?,
           name = ?,
           description = ?,
           image = ?,
           price = ?,
           old_price = ?,
           quantity = ?,
           rating = ?
       WHERE id = ?`,
      [
        Number(category_id),
        name.trim(),
        description || '',
        image || null,
        productPrice,
        oldPrice,
        stock,
        productRating,
        id
      ]
    );

    res.status(200).json({
      success: true,
      message: 'Product updated successfully.'
    });

  } catch (error) {
    console.error('Update product error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to update product.'
    });
  }
};


// ==========================================
// 4. DELETE PRODUCT
// ==========================================
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const [products] = await db.execute(
      'SELECT id FROM products WHERE id = ?',
      [id]
    );

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.'
      });
    }

    await db.execute(
      'DELETE FROM products WHERE id = ?',
      [id]
    );

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully.'
    });

  } catch (error) {
    console.error('Delete product error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to delete product.'
    });
  }
};


// ==========================================
// EXPORT FUNCTIONS
// ==========================================
module.exports = {
  getAllProducts,
  addProduct,
  updateProduct,
  deleteProduct
};

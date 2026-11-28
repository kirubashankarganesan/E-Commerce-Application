
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const db = require('./config/db');

// Routes
const authRoutes = require('./routes/authRoutes');
const orderRoutes = require('./routes/orderRoutes');
const productRoutes = require('./routes/productRoutes');
const adminRoutes = require('./routes/adminRoutes');
const categoryRoutes = require('./routes/categoryRoutes');

// Middleware
const authMiddleware = require('./middleware/authMiddleware');
const publicProductRoutes = require('./routes/publicProductRoutes');
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static image uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin/products', productRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', publicProductRoutes);
// Home API
app.get('/', (req, res) => {
  res.send('Shopping Mart API is running');
});

// Test database connection
app.get('/api/test-db', async (req, res) => {
  try {
    await db.query('SELECT 1');

    res.status(200).json({
      success: true,
      message: 'MySQL connected successfully'
    });
  } catch (error) {
    console.error('Database connection error:', error);

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Protected Profile API
app.get('/api/profile', authMiddleware, async (req, res) => {
  try {
    const [users] = await db.query(
      'SELECT id, name, email FROM users WHERE id = ?',
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Profile fetched successfully',
      user: users[0]
    });

  } catch (error) {
    console.error('Profile error:', error);

    res.status(500).json({
      success: false,
      message: 'Unable to fetch profile'
    });
  }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus
} = require('../controllers/adminController');

// Dashboard statistics
router.get(
  '/dashboard',
  authMiddleware,
  adminMiddleware,
  getDashboardStats
);

// Get all customer orders
router.get(
  '/orders',
  authMiddleware,
  adminMiddleware,
  getAllOrders
);

// Update customer order status
router.put(
  '/orders/:id/status',
  authMiddleware,
  adminMiddleware,
  updateOrderStatus
);

module.exports = router;

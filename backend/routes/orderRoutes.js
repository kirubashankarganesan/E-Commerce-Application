
const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');

const {
  createOrder,
  getMyOrders
} = require('../controllers/orderController');

router.get('/', authMiddleware, getMyOrders);
router.post('/', authMiddleware, createOrder);

module.exports = router;

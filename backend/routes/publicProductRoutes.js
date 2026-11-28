
const express = require('express');
const router = express.Router();

const { getAllProducts } = require('../controllers/productController');

// Public API - customers can view products without login
router.get('/', getAllProducts);

module.exports = router;

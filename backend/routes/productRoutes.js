
const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const upload = require('../middleware/uploadMiddleware');

const {
  getAllProducts,
  addProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');

// Admin product APIs
router.get(
  '/',
  authMiddleware,
  adminMiddleware,
  getAllProducts
);

router.post(
  '/',
  authMiddleware,
  adminMiddleware,
  upload.single('image'),
  addProduct
);

router.put(
  '/:id',
  authMiddleware,
  adminMiddleware,
  updateProduct
);

router.delete(
  '/:id',
  authMiddleware,
  adminMiddleware,
  deleteProduct
);

module.exports = router;

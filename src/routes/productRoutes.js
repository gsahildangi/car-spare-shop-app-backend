const express = require('express');
const {
  createProduct,
  getAllProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');

const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, createProduct);
router.get('/',  protect, getAllProducts);
router.get('/:id', protect, getSingleProduct);
router.put('/:id', protect, updateProduct);
router.delete('/:id', protect, deleteProduct);

module.exports = router;

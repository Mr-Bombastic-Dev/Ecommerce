const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { isLoggedIn, isAdmin, isSeller } = require('../middlewares/authMiddleware');
const multer = require('multer');
const path = require('path');

// ─── Multer Setup ─────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/images/products/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// ─── Public Routes ────────────────────────────────
router.get('/products', productController.getAllProducts);
router.get('/products/:id', productController.getProduct);

// ─── Seller Routes ────────────────────────────────
router.get('/seller/products', isLoggedIn, isSeller, productController.getMyProducts);
router.get('/seller/products/add', isLoggedIn, isSeller, productController.getAddProduct);
router.post('/seller/products/add', isLoggedIn, isSeller, upload.array('images', 5), productController.postAddProduct);

// ─── Delete — Seller apna, Admin sab ──────────────
router.delete('/products/:id', isLoggedIn, productController.deleteProduct);

module.exports = router;
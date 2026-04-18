const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { isLoggedIn} = require('../middlewares/authMiddleware');


router.get('/cart', isLoggedIn, cartController.getCart);
router.post('/cart/add', isLoggedIn, cartController.addToCart);
router.post('/cart/update', isLoggedIn, cartController.updateCart);
router.delete('/cart/remove/:itemId', isLoggedIn, cartController.removeFromCart);
router.post('/cart/clear', isLoggedIn, cartController.clearCart);

module.exports = router;
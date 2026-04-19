const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { isLoggedIn } = require('../middlewares/authMiddleware');

router.get('/checkout', isLoggedIn, orderController.getCheckout);
router.post('/orders/place', isLoggedIn, orderController.placeOrder);
router.get('/orders', isLoggedIn, orderController.getMyOrders);
router.get('/orders/:id', isLoggedIn, orderController.getOrderDetail);
router.post('/orders/:id/cancel', isLoggedIn, orderController.cancelOrder);

module.exports = router;
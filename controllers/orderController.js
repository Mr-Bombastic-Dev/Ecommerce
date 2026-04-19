const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// ─── Checkout Page ────────────────────────────────
exports.getCheckout = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      user: req.session.user._id
    }).populate('items.product');

    if (!cart || cart.items.length === 0) {
      req.session.error = 'Cart khali hai!';
      return res.redirect('/cart');
    }

    res.render('orders/checkout', {
      title: 'Checkout',
      cart
    });

  } catch (error) {
    console.log('Checkout Error:', error.message);
    res.redirect('/cart');
  }
};

// ─── Order Place ──────────────────────────────────
exports.placeOrder = async (req, res) => {
  try {
    const {
      street, city, state,
      pincode, phone, paymentMethod
    } = req.body;

    const cart = await Cart.findOne({
      user: req.session.user._id
    }).populate('items.product');

    if (!cart || cart.items.length === 0) {
      req.session.error = 'Cart khali hai!';
      return res.redirect('/cart');
    }

    // Stock check
    for (const item of cart.items) {
      if (item.product.stock < item.quantity) {
        req.session.error = `${item.product.name} ka stock nahi hai`;
        return res.redirect('/cart');
      }
    }

    // Order items
    const orderItems = cart.items.map(item => ({
      product: item.product._id,
      name: item.product.name,
      image: item.product.images.length > 0
        ? item.product.images[0].url
        : '',
      price: item.price,
      quantity: item.quantity
    }));

    const shippingPrice = cart.totalPrice > 500 ? 0 : 50;

    const order = await Order.create({
      user: req.session.user._id,
      orderItems,
      shippingAddress: { street, city, state, pincode, phone },
      paymentMethod: paymentMethod || 'COD',
      itemsPrice: cart.totalPrice,
      shippingPrice,
      totalPrice: cart.totalPrice + shippingPrice,
      paymentStatus: 'Pending',
      orderStatus: 'Processing'
    });

    // Stock update
    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.product._id, {
        $inc: { stock: -item.quantity }
      });
    }

    // Cart clear
    await Cart.findOneAndDelete({ user: req.session.user._id });

    req.session.success = 'Order place ho gaya!';
    res.redirect(`/orders/${order._id}`);

  } catch (error) {
    console.log('Place Order Error:', error.message);
    req.session.error = 'Order place nahi hua';
    res.redirect('/checkout');
  }
};

// ─── Order Detail ─────────────────────────────────
exports.getOrderDetail = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email');

    if (!order) {
      req.session.error = 'Order nahi mila';
      return res.redirect('/orders');
    }

    if (
      order.user._id.toString() !== req.session.user._id.toString() &&
      req.session.user.role !== 'admin'
    ) {
      req.session.error = 'Access nahi hai';
      return res.redirect('/orders');
    }

    res.render('orders/detail', {
      title: 'Order Detail',
      order
    });

  } catch (error) {
    console.log('Order Detail Error:', error.message);
    res.redirect('/orders');
  }
};

// ─── My Orders ────────────────────────────────────
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.session.user._id
    }).sort({ createdAt: -1 });

    res.render('orders/myorders', {
      title: 'Meri Orders',
      orders
    });

  } catch (error) {
    console.log('My Orders Error:', error.message);
    res.redirect('/');
  }
};

// ─── Cancel Order ─────────────────────────────────
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      req.session.error = 'Order nahi mila';
      return res.redirect('/orders');
    }

    if (order.orderStatus !== 'Processing') {
      req.session.error = 'Ye order cancel nahi ho sakta';
      return res.redirect(`/orders/${order._id}`);
    }

    for (const item of order.orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity }
      });
    }

    order.orderStatus = 'Cancelled';
    await order.save();

    req.session.success = 'Order cancel ho gaya!';
    res.redirect('/orders');

  } catch (error) {
    console.log('Cancel Order Error:', error.message);
    res.redirect('/orders');
  }
};
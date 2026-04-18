const Cart = require('../models/Cart');
const Product = require('../models/Product');

// cark checkout
exports.getCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({
            user: req.session.user._id
        }).populate('items.product');

        res.render('cart/index', {
            title: 'Your Cart',
            cart: cart || null
        });

    } catch (error) {
        console.log('Cart Error:', error.message);
        res.redirect('/');
    }
};

// cart mai add karo
exports.addToCart = async (req, res) => {

    try {
        const { productId, quantity } = req.body;
        const qty = parseInt(quantity) || 1;

        // Find the product
        const product = await Product.findById(productId);
        if (!product) {
            res.session.error = 'Product not found';
            return res.redirect('/products');
        }

        // stock check
        if (product.stock < qty) {
            req.session.error = 'Not enough stock available';
            return res.redirect('/products/${productId}');
        }

        // Find or create cart
        let cart = await Cart.findOne({ user: req.session.user._id });

        if (!cart) {

            // Create new cart
            cart = new Cart({
                user: req.session.user._id,
                items: [],
                totalPrice: 0
            });
        }

        // Check if product already in cart
        const existingItem = cart.items.find(
            item => item.product.toString() === productId
        );

        if (existingItem) {

            // Update quantity and price
            existingItem.quantity += qty;
        } else {
            // Quantity update
            cart.items.push({
                product: productId,
                quantity: qty,
                price: product.discountPrice > 0 ? product.discountPrice : product.price
            });
        }

        // Total price calculation
        cart.calculateTotal();
        await cart.save();

        req.session.success = 'Product added to cart';
        res.redirect('/cart');

    } catch (error) {
        console.log('Add to Cart Error:', error.message);
        res.redirect('/products');
    }
};

// Quantity update karo
exports.updateCart = async (req,res) => {

    try{
        const { itemId, quantity} = req.body;
        const qty = parseInt(quantity);

        const cart = await Cart.findOne({ user: req.session.user._id});
        if(!cart) return res.redirect('/cart');

        const item = cart.items.id(itemId);
        if(!item) return res.redirect('/cart');

        if(qty <= 0){

            // Remove item
            cart.items.pull(itemId);
        }else{
            item.quantity = qty;
        }

        cart.calculateTotal();
        await cart.save();

        res.redirect('/cart');

    } catch (error){
        consol.log('Update Cart Error:', error.message);
        res.redirect('/cart');
    }
};

// cart se item remove karo
exports.removeFromCart = async (req,res) => {

    try {
        const {itemId} = req.params;

        const cart = await Cart.findOne({ user: req.session.user._id});
        if(!cart) return res.redirect('/cart');

        cart.items.pull(itemId);
        cart.calculateTotal();
        await cart.save();

        req.session.success = 'Item removed from cart';
        res.redirect('/cart');
    } catch (error){
        console.log('Remove from Cart Error:', error.message);
        res.redirect('/cart');
    }
};

// cart clear karo
exports.clearCart = async (req, res) => {

    try{
        await Cart.findOneAndDelete({ user: req.session.user._id });
        res.redirect('/cart');
    } catch(error){
        console.log('Clear Cart Error:', error.message);
        res.redirect('/cart');
    }
};
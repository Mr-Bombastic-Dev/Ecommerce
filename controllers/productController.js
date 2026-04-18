const Product = require('../models/Product');

// ─── Saare Products ───────────────────────────────
exports.getAllProducts = async (req, res) => {
  try {
    const { category, search, sort } = req.query;

    let query = {};

    // Search
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    // Category filter
    if (category) {
      query.category = category;
    }

    // Sort
    let sortOption = {};
    if (sort === 'price_low') sortOption.price = 1;
    else if (sort === 'price_high') sortOption.price = -1;
    else if (sort === 'newest') sortOption.createdAt = -1;
    else sortOption.createdAt = -1;

    const products = await Product.find(query).sort(sortOption);

    res.render('products/index', {
      title: 'Products',
      products,
      category,
      search,
      sort
    });

  } catch (error) {
    console.log('Products Error:', error.message);
    res.redirect('/');
  }
};

// ─── Single Product ───────────────────────────────
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('seller', 'name');

    if (!product) {
      req.session.error = 'Product nahi mila';
      return res.redirect('/products');
    }

    res.render('products/detail', {
      title: product.name,
      product
    });

  } catch (error) {
    console.log('Product Error:', error.message);
    res.redirect('/products');
  }
};

// ─── Admin — Add Product Page ─────────────────────
exports.getAddProduct = (req, res) => {
  res.render('products/add', { title: 'Product Add Karo' });
};

// ─── Admin — Add Product Logic ────────────────────
// ─── Admin — Add Product Logic ────────────────────
exports.postAddProduct = async (req, res) => {
  try {
    const {
      name, description, price,
      discountPrice, category, brand, stock
    } = req.body;

    let images = [];
    if (req.files && req.files.length > 0) {
      images = req.files.map(file => ({
        url: '/images/products/' + file.filename,
        public_id: file.filename
      }));
    }

    const product = await Product.create({
      name,
      description,
      price,
      discountPrice: discountPrice || 0,
      category,
      brand,
      stock,
      images,
      seller: req.session.user._id  // ← Seller ka ID save hoga
    });

    req.session.success = 'Product add ho gaya!';
    res.redirect('/products');

  } catch (error) {
    console.log('Add Product Error:', error.message);
    req.session.error = 'Product add nahi hua';
    res.redirect('/admin/products/add');
  }
};

// ─── Seller ke Apne Products ──────────────────────
exports.getMyProducts = async (req, res) => {
  try {
    const products = await Product.find({ 
      seller: req.session.user._id  // Sirf apne products
    });

    res.render('products/myproducts', {
      title: 'Mere Products',
      products
    });

  } catch (error) {
    console.log('My Products Error:', error.message);
    res.redirect('/');
  }
};

// ─── Delete Product ───────────────────────────────
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      req.session.error = 'Product nahi mila';
      return res.redirect('/products');
    }

    // Seller sirf apna product delete kar sakta hai
    // Admin koi bhi delete kar sakta hai
    if (
      req.session.user.role === 'admin' ||
      product.seller.toString() === req.session.user._id.toString()
    ) {
      await Product.findByIdAndDelete(req.params.id);
      req.session.success = 'Product delete ho gaya!';
    } else {
      req.session.error = 'Ye tumhara product nahi hai';
    }

    res.redirect('/products');

  } catch (error) {
    console.log('Delete Error:', error.message);
    res.redirect('/products');
  }
};
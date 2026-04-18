// ─── Login Check ──────────────────────────────────
exports.isLoggedIn = (req, res, next) => {
  if (req.session.user) return next();
  req.session.error = 'Pehle login karo';
  res.redirect('/login');
};

// ─── Admin Check ──────────────────────────────────
exports.isAdmin = (req, res, next) => {
  if (req.session.user && req.session.user.role === 'admin') {
    return next();
  }
  req.session.error = 'Admin access required';
  res.redirect('/');
};

// ─── Seller Check ─────────────────────────────────
exports.isSeller = (req, res, next) => {
  if (req.session.user && 
     (req.session.user.role === 'seller' || 
      req.session.user.role === 'admin')) {
    return next();
  }
  req.session.error = 'Seller access required';
  res.redirect('/');
};

// ─── Delivery Check ───────────────────────────────
exports.isDelivery = (req, res, next) => {
  if (req.session.user && 
     (req.session.user.role === 'delivery' || 
      req.session.user.role === 'admin')) {
    return next();
  }
  req.session.error = 'Delivery access required';
  res.redirect('/');
};
const User = require('../models/User');

// ─── Register Page ───────────────────────────────
exports.getRegister = (req, res) => {
  res.render('auth/register', { title: 'Register' });
};

// ─── Register Logic ──────────────────────────────
exports.postRegister = async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    // Validation
    if (!name || !email || !password || !confirmPassword) {
      req.session.error = ' All fields are required'; 
      return res.redirect('/register');
    }

    if (password !== confirmPassword) {
      req.session.error = 'Password not matching'; 
      return res.redirect('/register');
    }

    if (password.length < 6) {
      req.session.error =  'Password should be at least 6 characters long';
      return res.redirect('/register');
    }

    // Check karo email pehle se toh nahi hai
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      req.session.error = 'This email is already registered';
      return res.redirect('/register');
    }

    // User banao
    const role = ['customer', 'seller', 'delivery'].includes(req.body.role) 
       ? req.body.role 
       : 'customer';

    const user = await User.create({ name, email, password, role });

    // Session set karo
    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    req.session.success = `Welcome ${user.name}! Account created successfully.`;
    res.redirect('/');

  } catch (error) {
    console.log('FULL ERROR:', error);
    console.log('ERROR MESSAGE:', error.message);
    console.log('ERROR STACK:', error.stack);
    req.session.error = 'Something went wrong, please try again';
    res.redirect('/register');
  }
};

// ─── Login Page ──────────────────────────────────
exports.getLogin = (req, res) => {
  res.render('auth/login', { title: 'Login' });
};

// ─── Login Logic ─────────────────────────────────
exports.postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      req.session.error = 'Email and password are required';
      return res.redirect('/login');
    }

    // User dhundo
    const user = await User.findOne({ email });
    if (!user) {
      req.session.error = 'Email or password is incorrect';
      return res.redirect('/login');
    }

    // Password check karo
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      req.session.error = 'Email or password is incorrect';
      return res.redirect('/login');
    }

    // Session set karo
    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    req.session.success = `Welcome back ${user.name}!`;
    res.redirect('/');

  } catch (error) {
    console.log(error);
    req.session.error = 'Something went wrong, please try again';
    res.redirect('/login');
  }
};

// ─── Logout ──────────────────────────────────────
exports.logout = (req, res) => {
  req.session.destroy();
  res.redirect('/login');
};
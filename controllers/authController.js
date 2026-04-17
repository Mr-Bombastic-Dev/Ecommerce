const User = require('../models/User');

// ─── Register Page ────────────────────────────────
exports.getRegister = (req, res) => {
  res.render('auth/register', { title: 'Register' });
};

// ─── Register Logic ───────────────────────────────
exports.postRegister = async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    if (!name || !email || !password || !confirmPassword) {
      req.session.error = 'Saare fields bharna zaroori hain';
      return res.redirect('/register');
    }
    if (password !== confirmPassword) {
      req.session.error = 'Passwords match nahi kar rahe';
      return res.redirect('/register');
    }
    if (password.length < 6) {
      req.session.error = 'Password 6 characters ka hona chahiye';
      return res.redirect('/register');
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      req.session.error = 'Ye email pehle se registered hai';
      return res.redirect('/register');
    }

    const user = await User.create({ name, email, password });

    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    req.session.success = `Welcome ${user.name}!`;
    res.redirect('/');

  } catch (error) {
    console.log('Register Error:', error.message);
    req.session.error = 'Kuch galat hua, dobara try karo';
    res.redirect('/register');
  }
};

// ─── Login Page ───────────────────────────────────
exports.getLogin = (req, res) => {
  res.render('auth/login', { title: 'Login' });
};

// ─── Login Logic ──────────────────────────────────
exports.postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      req.session.error = 'Email aur password zaroori hain';
      return res.redirect('/login');
    }

    const user = await User.findOne({ email });
    if (!user) {
      req.session.error = 'Email ya password galat hai';
      return res.redirect('/login');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      req.session.error = 'Email ya password galat hai';
      return res.redirect('/login');
    }

    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    req.session.success = `Welcome back ${user.name}!`;
    res.redirect('/');

  } catch (error) {
    console.log('Login Error:', error.message);
    req.session.error = 'Kuch galat hua, dobara try karo';
    res.redirect('/login');
  }
};

// ─── Logout ───────────────────────────────────────
exports.logout = (req, res) => {
  req.session.destroy();
  res.redirect('/login');
};
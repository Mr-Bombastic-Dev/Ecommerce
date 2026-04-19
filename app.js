const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo').default;
const morgan = require('morgan');
const methodOverride = require('method-override');
const path = require('path');
require('dotenv').config();

const connectDB = require('./config/connection');

const app = express();

// ─── Database ─────────────────────────────────────
connectDB();

// ─── View Engine ──────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ─── Middlewares ──────────────────────────────────
app.use(morgan('dev'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

// ─── Session — connect-mongo 6 ───────────────────
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI,
    collectionName: 'sessions'
  }),
  cookie: { maxAge: 1000 * 60 * 60 * 24 * 7 }
}));

// ─── Global Variables ─────────────────────────────
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.success = req.session.success || null;
  res.locals.error = req.session.error || null;
  req.session.success = null;
  req.session.error = null;
  next();
});

// ─── Routes ───────────────────────────────────────
const authRoutes = require('./routes/authRoutes');
app.use('/', authRoutes);

const productRoutes = require('./routes/productRoutes');
app.use('/',productRoutes);

const cartRoutes = require('./routes/cartRoutes');
app.use('/', cartRoutes);

const orderRoutes = require('./routes/orderRoutes');
app.use('/',orderRoutes);

// ─── Home ─────────────────────────────────────────
app.get('/', (req, res) => {
  res.render('index', { title: 'Home' });
});

// ─── Express 5 Error Handler ──────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('index', { title: 'Error' });
});

// ─── Server ───────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
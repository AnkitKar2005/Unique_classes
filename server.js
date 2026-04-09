require('dotenv').config();
const path    = require('path');
const express = require('express');
const cors    = require('cors');
const morgan  = require('morgan');
const rateLimit = require('express-rate-limit');

const connectDB            = require('./config/db');
const { errorHandler, notFound } = require('./middlewares/errorHandler');

const app  = express();
const PORT = process.env.PORT || 5000;

// ─── RATE LIMITING ────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max:      Number(process.env.RATE_LIMIT_MAX)        || 100,
  standardHeaders: true, legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 20,
  message: { success: false, message: 'Too many login attempts. Wait 15 minutes.' },
});

// ─── CORS ─────────────────────────────────────────────────────────
// When frontend is served from this same server, CORS isn't needed
// for the main site — but kept for any external API consumers.
app.use(cors({ origin: true, credentials: true }));

// ─── BODY PARSERS ─────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── LOGGER ───────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

// ─── RATE LIMITS ─────────────────────────────────────────────────
app.use('/api/', limiter);
app.use('/api/auth', authLimiter);

// ─── HEALTH CHECK ─────────────────────────────────────────────────
app.get('/health', (req, res) =>
  res.json({ success: true, message: '🪷 Unique Sanskrit Classes is running', timestamp: new Date() })
);

// ─── API ROUTES ───────────────────────────────────────────────────
app.use('/api/auth',        require('./routes/auth'));
app.use('/api/users',       require('./routes/users'));
app.use('/api/courses',     require('./routes/courses'));
app.use('/api',             require('./routes/enrollments'));
app.use('/api/tests',       require('./routes/tests'));
app.use('/api/questions',   require('./routes/tests'));
app.use('/api/results',     require('./routes/results'));
app.use('/api/resources',   require('./routes/resources'));
app.use('/api/blogs',       require('./routes/blogs'));
app.use('/api/leads',       require('./routes/leads'));
app.use('/api/fees',        require('./routes/fees'));
app.use('/api/attendance',  require('./routes/attendance'));
app.use('/api/analytics',   require('./routes/analytics'));
app.use('/api/live-classes',require('./routes/liveClasses'));
app.use('/api/recordings',  require('./routes/recordings'));

// ─── SERVE FRONTEND ───────────────────────────────────────────────
// All non-API requests get index.html from /public
app.use(express.static(path.join(__dirname, 'public')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ─── ERROR HANDLING ───────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── START ────────────────────────────────────────────────────────
const start = async () => {
  await connectDB();
  const server = app.listen(PORT, () => {
    console.log(`\n🪷  Unique Sanskrit Classes`);
    console.log(`🚀  Running at http://localhost:${PORT}`);
    console.log(`🌐  Frontend  → http://localhost:${PORT}`);
    console.log(`📡  API       → http://localhost:${PORT}/api`);
    console.log(`💚  Health    → http://localhost:${PORT}/health\n`);
  });

  const shutdown = (sig) => {
    console.log(`\n${sig} — shutting down…`);
    server.close(() => { console.log('Closed.'); process.exit(0); });
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT',  () => shutdown('SIGINT'));
  process.on('unhandledRejection', (err) => {
    console.error('Unhandled rejection:', err.message);
    server.close(() => process.exit(1));
  });
};

start();

/**
 * Express application (no side effects).
 *
 * Building the app separately from server.js lets the test suite import it
 * without opening a port, connecting to MongoDB or validating production env.
 */
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { sanitizeInput } = require('./middleware/sanitize');

const isTest = process.env.NODE_ENV === 'test';

/** Allowed origins come from CLIENT_URL (comma separated) and an optional regex. */
function buildCorsOptions() {
  const allowed = (process.env.CLIENT_URL || '')
    .split(',')
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean);
  const pattern = process.env.CORS_ORIGIN_PATTERN ? new RegExp(process.env.CORS_ORIGIN_PATTERN) : null;

  return {
    origin(origin, cb) {
      if (!origin) return cb(null, true); // curl, health checks, server-to-server
      if (allowed.length === 0 && process.env.NODE_ENV !== 'production') return cb(null, true);
      if (allowed.includes(origin)) return cb(null, true);
      if (pattern && pattern.test(origin)) return cb(null, true);
      return cb(null, false);
    },
  };
}

function createApp() {
  const app = express();

  app.set('trust proxy', 1); // Render / Vercel sit behind one proxy hop
  app.disable('x-powered-by');
  // Plain string values only: ?city[$ne]=x stays the literal key "city[$ne]".
  app.set('query parser', 'simple');

  app.use(helmet());
  app.use(cors(buildCorsOptions()));
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));
  app.use(sanitizeInput);

  if (!isTest) {
    app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
    app.use(
      rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: 300,
        standardHeaders: 'draft-7',
        legacyHeaders: false,
        message: { message: 'Too many requests, please try again in a few minutes.' },
      })
    );
  }

  app.get('/', (req, res) => {
    res.json({ name: 'Flavors of Israel API', status: 'ok', docs: '/api/health' });
  });

  app.get('/api/health', (req, res) => {
    const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
    res.json({
      status: 'ok',
      database: states[mongoose.connection.readyState] || 'unknown',
      demoMode: process.env.DEMO_MODE === 'true',
      uptimeSeconds: Math.round(process.uptime()),
    });
  });

  app.use('/api/users', require('./routes/user.routes'));
  app.use('/api/demo', require('./routes/demo.routes'));
  app.use('/api/cards', require('./routes/card.routes'));
  app.use('/api/v3', require('./routes/v3.routes'));
  app.use('/api/restaurants', require('./routes/restaurant.routes'));
  app.use('/api/dishes', require('./routes/dish.routes'));
  app.use('/api/recipe-books', require('./routes/recipeBook.routes'));
  app.use('/api/recipes', require('./routes/recipe.routes'));
  app.use('/api/upload', require('./routes/upload.routes'));
  app.use('/api/community-posts', require('./routes/communityPost.routes'));
  app.use('/api/like', require('./routes/like.routes'));
  app.use('/api/admin', require('./routes/admin.routes'));
  // Google Places import retired in V3 (paid API).

  app.use('/api', (req, res) => {
    res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found` });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const status = err.status || err.statusCode || (err.name === 'MulterError' ? 400 : 500);
    if (status >= 500 && !isTest) console.error(err);
    res.status(status).json({
      message: status >= 500 ? 'Internal server error' : err.message,
    });
  });

  return app;
}

module.exports = { createApp, buildCorsOptions };

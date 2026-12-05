/**
 * Process entry point: validate configuration, connect to MongoDB, listen.
 * The Express app itself lives in app.js.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const { validateEnv } = require('./utils/envValidator');
const { createApp } = require('./app');
const { ensureDemoData } = require('./lib/demoSeed');

const PORT = process.env.PORT || 5000;

async function start() {
  console.log('Checking environment...');
  const { valid } = validateEnv();
  if (!valid) {
    console.error('Invalid environment. See backend/.env.example.');
    process.exit(1);
  }

  const app = createApp();

  // Listen first so Render's health check passes during a slow Atlas handshake.
  app.listen(PORT, () => console.log(`API listening on port ${PORT}`));

  try {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    return;
  }

  if (process.env.DEMO_MODE === 'true') {
    try {
      await ensureDemoData();
    } catch (err) {
      console.error('Demo seed failed:', err.message);
    }
  }
}

if (require.main === module) {
  start();
}

module.exports = { start };

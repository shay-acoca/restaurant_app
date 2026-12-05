#!/usr/bin/env node
/**
 * Seed (or reset) the public demo environment: npm run seed:demo
 * The API also does this automatically at start-up when DEMO_MODE=true
 * (see lib/demoSeed.js > ensureDemoData).
 */
require('dotenv').config();
const mongoose = require('mongoose');
const { seedDemo } = require('../lib/demoSeed');

(async () => {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set');
  await mongoose.connect(process.env.MONGODB_URI);
  await seedDemo();
  await mongoose.disconnect();
})().catch(async (err) => {
  console.error('Seed failed:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});

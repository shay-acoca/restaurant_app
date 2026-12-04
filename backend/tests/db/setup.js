/**
 * Database helpers for integration tests.
 *
 * - CI: set MONGODB_TEST_URI (GitHub Actions starts a MongoDB service).
 * - Local: falls back to mongodb-memory-server (downloads a mongod binary once).
 * - SKIP_DB_TESTS=true skips these suites (e.g. offline sandboxes).
 */
const mongoose = require('mongoose');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret_key_with_at_least_32_chars';
process.env.NODE_ENV = 'test';

const describeDb = process.env.SKIP_DB_TESTS === 'true' ? describe.skip : describe;

let memoryServer;

const connectDB = async () => {
  let uri = process.env.MONGODB_TEST_URI;
  if (!uri) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
  }
  await mongoose.connect(uri);
};

const closeDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  }
  if (memoryServer) await memoryServer.stop();
};

const clearDB = async () => {
  if (mongoose.connection.readyState === 0) return;
  await Promise.all(Object.values(mongoose.connection.collections).map((c) => c.deleteMany({})));
};

module.exports = { connectDB, closeDB, clearDB, describeDb };

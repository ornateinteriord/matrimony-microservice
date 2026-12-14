const mongoose = require('mongoose');
const { ensureDatabaseIndexes } = require('../utils/ensureIndexes');
const { isCloudflareWorker } = require('../utils/runtime');

let connectPromise = null;
let indexesEnsured = false;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not set');
  }

  if (isCloudflareWorker()) {
    // In Cloudflare Workers, sockets cannot be safely reused across separate request I/O contexts.
    // Ensure any leftover socket state from a finished request is cleared before connecting in this request.
    if (mongoose.connection.readyState !== 0) {
      try {
        await mongoose.disconnect();
      } catch {
        // Ignore disconnect errors on stale sockets
      }
    }
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    return mongoose.connection;
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectPromise) {
    return connectPromise;
  }

  connectPromise = (async () => {
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 10000,
      });
      console.log('MongoDB connected successfully');

      if (!indexesEnsured) {
        indexesEnsured = true;
        // Fire-and-forget safe index creation after connection opens (never crashes boot on legacy conflicts)
        void ensureDatabaseIndexes();
      }

      return mongoose.connection;
    } catch (err) {
      console.error('MongoDB connection error:', err);
      process.exit(1);
    } finally {
      connectPromise = null;
    }
  })();

  return connectPromise;
};

const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    try {
      await mongoose.disconnect();
    } catch {
      // Ignore disconnect errors during cleanup
    }
  }
};

module.exports = connectDB;
module.exports.disconnectDB = disconnectDB;

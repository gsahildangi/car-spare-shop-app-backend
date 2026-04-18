const mongoose = require('mongoose');

/**
 * Connects to MongoDB once per process. Mongoose buffers commands until connected.
 */
async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not set in environment');
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(uri);
}

module.exports = { connectDatabase };

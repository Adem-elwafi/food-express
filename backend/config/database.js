const mongoose = require('mongoose');

async function connectDB(uriOverride) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri =
    uriOverride ||
    (process.env.NODE_ENV === 'test'
      ? process.env.MONGO_TEST_URI || 'mongodb://127.0.0.1:27017/foodexpress_test'
      : process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/foodexpress');

  const conn = await mongoose.connect(uri);
  return conn;
}

async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = { connectDB, disconnectDB };

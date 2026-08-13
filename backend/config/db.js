const dns = require('dns');

// Only attempt custom DNS servers locally if not running inside Vercel serverless environment
if (!process.env.VERCEL) {
  try {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  } catch (e) {
    // Ignore DNS override errors if restricted
  }
}

const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  if (mongoose.connection.readyState >= 1) {
    isConnected = true;
    return;
  }

  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/fixmycity';
    const conn = await mongoose.connect(mongoUri, {
      dbName: 'fixmycity',
      serverSelectionTimeoutMS: 10000
    });
    isConnected = true;
    console.log(`[MongoDB Cloud Connected]: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`[MongoDB Notice]: Database connection notice (${error.message}).`);
    isConnected = false;
  }
};

const getIsConnected = () => isConnected || mongoose.connection.readyState === 1;

module.exports = { connectDB, getIsConnected };

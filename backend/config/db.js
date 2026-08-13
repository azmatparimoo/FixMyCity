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
let lastError = null;

const connectDB = async () => {
  if (mongoose.connection.readyState >= 1) {
    isConnected = true;
    return;
  }

  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/fixmycity';
    
    if (!mongoUri || (mongoUri.includes('localhost') && process.env.VERCEL)) {
      console.warn('[MongoDB Warning]: MONGODB_URI is not configured in Vercel Environment Variables.');
    }

    const conn = await mongoose.connect(mongoUri, {
      dbName: 'fixmycity',
      serverSelectionTimeoutMS: 10000,
      bufferCommands: false
    });
    
    isConnected = true;
    lastError = null;
    console.log(`[MongoDB Cloud Connected]: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`[MongoDB Error]: Database connection error (${error.message}).`);
    isConnected = false;
    lastError = error.message;
  }
};

const getIsConnected = () => isConnected || mongoose.connection.readyState === 1;

const getDbState = () => ({
  isConnected: getIsConnected(),
  readyState: mongoose.connection.readyState,
  lastError
});

module.exports = { connectDB, getDbState, getIsConnected };

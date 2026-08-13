const dns = require('dns');
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {
  // Ignore DNS override errors if restricted
}

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Issue = require('./models/Issue');
const User = require('./models/User');

dotenv.config({ path: path.join(__dirname, '.env') });

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/fixmycity';
    console.log(`Connecting to MongoDB...`);
    await mongoose.connect(mongoUri, {
      dbName: 'fixmycity'
    });
    console.log('[MongoDB Connected]: Connected to Cloud Atlas Database successfully!');

    await Issue.deleteMany({});
    await User.deleteMany({});

    console.log('Creating Authentic Admin & Citizen accounts...');

    await User.create({
      name: 'City Admin Officer',
      email: 'admin@fixmycity.gov',
      password: 'admin123',
      role: 'admin',
      phone: '+1-800-FIX-CITY'
    });

    await User.create({
      name: 'Rahul Sharma',
      email: 'citizen@fixmycity.org',
      password: 'citizen123',
      role: 'citizen',
      phone: '+91-9876543210'
    });

    console.log('Database Initialization Completed Successfully!');
    console.log('====================================');
    console.log('Admin Login: admin@fixmycity.gov / admin123');
    console.log('Citizen Login: citizen@fixmycity.org / citizen123');
    console.log('====================================');

    process.exit(0);
  } catch (error) {
    console.error('Seeding Error:', error);
    process.exit(1);
  }
};

seedDB();

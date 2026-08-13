const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { getIsConnected } = require('../config/db');
const { sendOTP } = require('../services/emailService');

// Temporary in-memory OTP store (email -> { otp, expiresAt })
const otpStore = new Map();

// Helper to sign JWT token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    process.env.JWT_SECRET || 'fixmycity_super_secret_jwt_key_2026',
    { expiresIn: '30d' }
  );
};

// @route   POST /api/auth/send-otp
// @desc    Send 6-digit Email OTP for registration verification
router.post('/send-otp', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required' });
    }

    // Generate random 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

    otpStore.set(email.toLowerCase(), { otp, expiresAt });

    const mailResult = await sendOTP(email, otp);

    return res.json({
      success: true,
      message: `Verification OTP sent to ${email}`,
      mode: mailResult.mode,
      devOtp: mailResult.otp || null // Dev helper if SMTP credentials are default
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/auth/verify-otp
// @desc    Verify 6-digit Email OTP
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ success: false, message: 'Email and OTP code are required' });
    }

    const record = otpStore.get(email.toLowerCase());
    if (!record) {
      return res.status(400).json({ success: false, message: 'OTP has expired or was not requested. Please request a new OTP.' });
    }

    if (Date.now() > record.expiresAt) {
      otpStore.delete(email.toLowerCase());
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new OTP.' });
    }

    if (record.otp !== otp.trim()) {
      return res.status(400).json({ success: false, message: 'Invalid OTP code. Please check your email and try again.' });
    }

    // OTP Verified! Mark verified and delete OTP
    otpStore.delete(email.toLowerCase());
    return res.json({ success: true, message: 'Email verified successfully!' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/auth/register
// @desc    Register a new citizen or admin
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, phone, adminSecret } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }

    let userRole = 'citizen';
    if (role === 'admin') {
      const expectedCode = process.env.ADMIN_SECRET_CODE || 'admin123';
      if (adminSecret && adminSecret === expectedCode) {
        userRole = 'admin';
      } else {
        return res.status(400).json({ success: false, message: 'Invalid admin registration passcode' });
      }
    }

    if (getIsConnected()) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ success: false, message: 'User with this email already exists' });
      }

      const user = await User.create({
        name,
        email,
        password,
        role: userRole,
        phone: phone || ''
      });

      const token = generateToken(user);
      return res.status(201).json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    } else {
      // Fallback mock registration mode
      const mockUser = {
        _id: 'user_' + Date.now(),
        name,
        email,
        role: userRole
      };
      const token = generateToken(mockUser);
      return res.status(201).json({
        success: true,
        token,
        user: {
          id: mockUser._id,
          name: mockUser.name,
          email: mockUser.email,
          role: mockUser.role
        }
      });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    // Configured Admin Login Credentials check from .env file
    const adminEmailEnv = (process.env.ADMIN_EMAIL || 'admin@fixmycity.gov').toLowerCase();
    const adminPasswordEnv = process.env.ADMIN_PASSWORD || 'admin123';

    if (email.toLowerCase() === adminEmailEnv && password === adminPasswordEnv) {
      const mockAdmin = {
        _id: 'admin_env_id',
        name: 'City Admin Officer',
        email: adminEmailEnv,
        role: 'admin'
      };
      const token = generateToken(mockAdmin);
      return res.json({
        success: true,
        token,
        user: mockAdmin
      });
    }

    // Default demo citizen login
    if (email.toLowerCase() === 'citizen@fixmycity.org' && password === 'citizen123') {
      const mockCitizen = {
        _id: 'citizen_demo_id',
        name: 'Rahul Sharma (Citizen)',
        email: 'citizen@fixmycity.org',
        role: 'citizen'
      };
      const token = generateToken(mockCitizen);
      return res.json({
        success: true,
        token,
        user: mockCitizen
      });
    }

    if (getIsConnected()) {
      const user = await User.findOne({ email }).select('+password');
      if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }

      const isMatch = await user.matchPassword(password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }

      const token = generateToken(user);
      return res.json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    } else {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user profile
router.get('/me', protect, async (req, res) => {
  return res.json({
    success: true,
    user: req.user
  });
});

module.exports = router;

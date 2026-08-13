const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getIsConnected } = require('../config/db');

// Protect middleware - requires valid JWT
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fixmycity_super_secret_jwt_key_2026');

      if (getIsConnected()) {
        req.user = await User.findById(decoded.id).select('-password');
      } else {
        // Fallback mock user if database is not active
        req.user = {
          _id: decoded.id || 'mock_user_1',
          name: decoded.name || 'Demo Citizen',
          email: decoded.email || 'citizen@demo.com',
          role: decoded.role || 'citizen'
        };
      }

      if (!req.user) {
        return res.status(401).json({ success: false, message: 'User no longer exists' });
      }

      return next();
    } catch (error) {
      return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
  }
};

// Admin authorization check
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ success: false, message: 'Access denied: Admin permissions required' });
};

// Optional auth middleware (doesn't fail if no token)
const optionalAuth = (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fixmycity_super_secret_jwt_key_2026');
      req.user = decoded;
    } catch (e) {
      // ignore
    }
  }
  next();
};

module.exports = { protect, adminOnly, optionalAuth };

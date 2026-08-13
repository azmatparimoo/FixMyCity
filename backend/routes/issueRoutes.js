const express = require('express');
const router = express.Router();
const Issue = require('../models/Issue');
const upload = require('../middleware/upload');
const { optionalAuth, protect } = require('../middleware/auth');
const { getIsConnected } = require('../config/db');
const { sendReportConfirmation } = require('../services/emailService');

// In-memory array store for instant fallback demo if DB is offline
const mockStore = require('../mockStore');

// Helper to notify all socket clients
const emitSocketEvent = (req, eventName, data) => {
  const io = req.app.get('socketio');
  if (io) {
    io.emit(eventName, data);
  }
};

// Safe Multer upload wrapper middleware
const handleUpload = (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      console.warn('[Upload Notice]:', err.message);
    }
    next();
  });
};

// @route   GET /api/issues
// @desc    Get all issues with optional filtering (status, category, search) or near-me query
router.get('/', async (req, res) => {
  try {
    const { status, category, search, lat, lng, radius } = req.query;

    if (getIsConnected()) {
      let filter = {};

      if (status && status !== 'All') {
        filter.status = status;
      }
      if (category && category !== 'All') {
        filter.category = category;
      }
      if (search) {
        filter.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { address: { $regex: search, $options: 'i' } }
        ];
      }

      // GeoSpatial near query if lat and lng provided
      if (lat && lng) {
        const maxDistanceInMeters = (parseFloat(radius) || 10) * 1000; // default 10 km
        filter.location = {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [parseFloat(lng), parseFloat(lat)]
            },
            $maxDistance: maxDistanceInMeters
          }
        };
      }

      const issues = await Issue.find(filter).sort({ createdAt: -1 });
      return res.json({ success: true, count: issues.length, data: issues });
    } else {
      // Return filtered mock data
      let list = mockStore.getIssues();
      if (status && status !== 'All') {
        list = list.filter((i) => i.status === status);
      }
      if (category && category !== 'All') {
        list = list.filter((i) => i.category === category);
      }
      if (search) {
        const q = search.toLowerCase();
        list = list.filter(
          (i) => i.title.toLowerCase().includes(q) || i.description.toLowerCase().includes(q) || (i.address && i.address.toLowerCase().includes(q))
        );
      }
      return res.json({ success: true, count: list.length, data: list });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/issues/:id
// @desc    Get single issue details
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (getIsConnected()) {
      const issue = await Issue.findById(id);
      if (!issue) {
        return res.status(404).json({ success: false, message: 'Issue not found' });
      }
      return res.json({ success: true, data: issue });
    } else {
      const issue = mockStore.getIssues().find((i) => i._id === id);
      if (!issue) {
        return res.status(404).json({ success: false, message: 'Issue not found' });
      }
      return res.json({ success: true, data: issue });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/issues
// @desc    Create a new issue with photo upload
router.post('/', handleUpload, optionalAuth, async (req, res) => {
  try {
    const { title, description, category, priority, lat, lng, address, reporterName } = req.body;

    if (!title || !description) {
      return res.status(400).json({ success: false, message: 'Title and description are required' });
    }

    // Default latitude & longitude fallback if not passed (e.g. Delhi center default 28.6139, 77.209)
    const latitude = parseFloat(lat) || 28.6139;
    const longitude = parseFloat(lng) || 77.209;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : '';

    const reporterData = {
      id: req.user ? req.user.id : null,
      name: req.user ? req.user.name : reporterName || 'Citizen',
      email: req.user ? req.user.email : ''
    };

    const initialHistory = [
      {
        status: 'Pending',
        updatedBy: reporterData.name,
        comment: 'Issue reported by citizen',
        timestamp: new Date()
      }
    ];

    if (getIsConnected()) {
      const newIssue = await Issue.create({
        title,
        description,
        category: category || 'Pothole',
        priority: priority || 'Medium',
        imageUrl,
        address: address || 'Geo-tagged coordinates',
        location: {
          type: 'Point',
          coordinates: [longitude, latitude] // GeoJSON: [lng, lat]
        },
        reporter: reporterData,
        statusHistory: initialHistory
      });

      emitSocketEvent(req, 'issueCreated', newIssue);

      // Asynchronously send email confirmation receipt to citizen
      if (reporterData.email) {
        sendReportConfirmation(reporterData.email, newIssue).catch(e => console.warn('[Email Notice]:', e.message));
      }

      return res.status(201).json({ success: true, data: newIssue });
    } else {
      // Mock store addition
      const mockIssue = {
        _id: 'issue_' + Date.now(),
        title,
        description,
        category: category || 'Pothole',
        status: 'Pending',
        priority: priority || 'Medium',
        imageUrl: imageUrl || '',
        address: address || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
        location: {
          type: 'Point',
          coordinates: [longitude, latitude]
        },
        reporter: reporterData,
        upvotes: [],
        comments: [],
        statusHistory: initialHistory,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockStore.addIssue(mockIssue);
      emitSocketEvent(req, 'issueCreated', mockIssue);

      if (reporterData.email) {
        sendReportConfirmation(reporterData.email, mockIssue).catch(e => console.warn('[Email Notice]:', e.message));
      }

      return res.status(201).json({ success: true, data: mockIssue });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/issues/:id/upvote
// @desc    Upvote / Toggle upvote on an issue
router.post('/:id/upvote', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const voterId = req.user ? req.user.id : req.body.visitorId || 'visitor_' + req.ip;

    if (getIsConnected()) {
      const issue = await Issue.findById(id);
      if (!issue) {
        return res.status(404).json({ success: false, message: 'Issue not found' });
      }

      const index = issue.upvotes.indexOf(voterId);
      if (index === -1) {
        issue.upvotes.push(voterId);
      } else {
        issue.upvotes.splice(index, 1);
      }

      await issue.save();
      emitSocketEvent(req, 'issueUpvoted', { issueId: issue._id, upvotes: issue.upvotes });
      return res.json({ success: true, upvotes: issue.upvotes, count: issue.upvotes.length });
    } else {
      const issue = mockStore.getIssues().find((i) => i._id === id);
      if (!issue) {
        return res.status(404).json({ success: false, message: 'Issue not found' });
      }

      const index = issue.upvotes.indexOf(voterId);
      if (index === -1) {
        issue.upvotes.push(voterId);
      } else {
        issue.upvotes.splice(index, 1);
      }

      emitSocketEvent(req, 'issueUpvoted', { issueId: issue._id, upvotes: issue.upvotes });
      return res.json({ success: true, upvotes: issue.upvotes, count: issue.upvotes.length });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/issues/:id/comments
// @desc    Add a comment to an issue
router.post('/:id/comments', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { text, userName } = req.body;

    if (!text || text.trim() === '') {
      return res.status(400).json({ success: false, message: 'Comment text is required' });
    }

    const commentObj = {
      userId: req.user ? req.user.id : null,
      userName: req.user ? req.user.name : userName || 'Citizen',
      text: text.trim(),
      createdAt: new Date()
    };

    if (getIsConnected()) {
      const issue = await Issue.findById(id);
      if (!issue) {
        return res.status(404).json({ success: false, message: 'Issue not found' });
      }

      issue.comments.push(commentObj);
      await issue.save();

      emitSocketEvent(req, 'issueCommentAdded', { issueId: issue._id, comments: issue.comments });
      return res.json({ success: true, data: issue.comments });
    } else {
      const issue = mockStore.getIssues().find((i) => i._id === id);
      if (!issue) {
        return res.status(404).json({ success: false, message: 'Issue not found' });
      }

      issue.comments.push(commentObj);
      emitSocketEvent(req, 'issueCommentAdded', { issueId: issue._id, comments: issue.comments });
      return res.json({ success: true, data: issue.comments });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const Issue = require('../models/Issue');
const { protect, adminOnly } = require('../middleware/auth');
const { getIsConnected } = require('../config/db');
const mockStore = require('../mockStore');
const { sendResolutionOrRejectionEmail } = require('../services/emailService');

// Helper to broadcast socket updates
const emitSocketEvent = (req, eventName, data) => {
  const io = req.app.get('socketio');
  if (io) {
    io.emit(eventName, data);
  }
};

// @route   PATCH /api/admin/issues/:id/status
// @desc    Update issue status (Admin only) - Locked once Resolved or Rejected
router.patch('/issues/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, comment } = req.body;

    const validStatuses = ['Pending', 'In Progress', 'Resolved', 'Rejected'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Valid status required: Pending, In Progress, Resolved, Rejected' });
    }

    const historyEntry = {
      status,
      updatedBy: req.user ? req.user.name : 'City Admin',
      comment: comment || `Status updated to ${status}`,
      timestamp: new Date()
    };

    if (getIsConnected()) {
      const issue = await Issue.findById(id);
      if (!issue) {
        return res.status(404).json({ success: false, message: 'Issue not found' });
      }

      // Lock check: Once an issue is Resolved or Rejected, it cannot be modified further
      if (issue.status === 'Resolved' || issue.status === 'Rejected') {
        return res.status(400).json({
          success: false,
          message: `This issue has already been ${issue.status.toLowerCase()} and is permanently locked from further modifications.`
        });
      }

      issue.status = status;
      issue.statusHistory.push(historyEntry);
      await issue.save();

      emitSocketEvent(req, 'issueStatusUpdated', { issueId: issue._id, status: issue.status, issue });

      // Send resolution/rejection notification email to BOTH Citizen and Admin Officer
      if (status === 'Resolved' || status === 'Rejected') {
        const citizenEmail = issue.reporter?.email;
        const adminEmail = req.user?.email || process.env.ADMIN_EMAIL || 'admin@fixmycity.gov';
        const recipients = [citizenEmail, adminEmail].filter(Boolean);

        if (recipients.length > 0) {
          sendResolutionOrRejectionEmail(recipients, issue, status, comment).catch(() => {});
        }
      }

      return res.json({ success: true, data: issue });
    } else {
      const issue = mockStore.getIssues().find((i) => i._id === id);
      if (!issue) {
        return res.status(404).json({ success: false, message: 'Issue not found' });
      }

      if (issue.status === 'Resolved' || issue.status === 'Rejected') {
        return res.status(400).json({
          success: false,
          message: `This issue has already been ${issue.status.toLowerCase()} and is permanently locked from further modifications.`
        });
      }

      issue.status = status;
      issue.statusHistory.push(historyEntry);
      issue.updatedAt = new Date();

      emitSocketEvent(req, 'issueStatusUpdated', { issueId: issue._id, status: issue.status, issue });

      if (status === 'Resolved' || status === 'Rejected') {
        const citizenEmail = issue.reporter?.email;
        const adminEmail = req.user?.email || process.env.ADMIN_EMAIL || 'admin@fixmycity.gov';
        const recipients = [citizenEmail, adminEmail].filter(Boolean);

        if (recipients.length > 0) {
          sendResolutionOrRejectionEmail(recipients, issue, status, comment).catch(() => {});
        }
      }

      return res.json({ success: true, data: issue });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/admin/issues/:id
// @desc    Delete issue (Admin only)
router.delete('/issues/:id', protect, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;

    if (getIsConnected()) {
      const issue = await Issue.findByIdAndDelete(id);
      if (!issue) {
        return res.status(404).json({ success: false, message: 'Issue not found' });
      }
      emitSocketEvent(req, 'issueDeleted', { issueId: id });
      return res.json({ success: true, message: 'Issue deleted successfully' });
    } else {
      const deleted = mockStore.deleteIssue(id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Issue not found' });
      }
      emitSocketEvent(req, 'issueDeleted', { issueId: id });
      return res.json({ success: true, message: 'Issue deleted successfully' });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/admin/stats
// @desc    Get dashboard stats summary
router.get('/stats', async (req, res) => {
  try {
    let issues = [];
    if (getIsConnected()) {
      issues = await Issue.find({});
    } else {
      issues = mockStore.getIssues();
    }

    const total = issues.length;
    const pending = issues.filter((i) => i.status === 'Pending').length;
    const inProgress = issues.filter((i) => i.status === 'In Progress').length;
    const resolved = issues.filter((i) => i.status === 'Resolved').length;
    const rejected = issues.filter((i) => i.status === 'Rejected').length;

    const categoryStats = {
      Pothole: issues.filter((i) => i.category === 'Pothole').length,
      Streetlight: issues.filter((i) => i.category === 'Streetlight').length,
      Garbage: issues.filter((i) => i.category === 'Garbage').length,
      'Water Leakage': issues.filter((i) => i.category === 'Water Leakage').length,
      'Road Sign': issues.filter((i) => i.category === 'Road Sign').length,
      Other: issues.filter((i) => i.category === 'Other').length
    };

    return res.json({
      success: true,
      stats: {
        total,
        pending,
        inProgress,
        resolved,
        rejected,
        byCategory: categoryStats
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;

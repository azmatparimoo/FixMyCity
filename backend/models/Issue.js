const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  userName: { type: String, required: true },
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const statusHistorySchema = new mongoose.Schema({
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
    required: true
  },
  updatedBy: { type: String, default: 'System' },
  comment: { type: String, default: '' },
  timestamp: { type: Date, default: Date.now }
});

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a title for the issue'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
      trim: true
    },
    category: {
      type: String,
      enum: ['Pothole', 'Streetlight', 'Garbage', 'Water Leakage', 'Road Sign', 'Other'],
      default: 'Pothole'
    },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
      default: 'Pending'
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium'
    },
    imageUrl: {
      type: String,
      default: ''
    },
    address: {
      type: String,
      default: 'Location specified on map'
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true
      }
    },
    reporter: {
      id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      name: { type: String, default: 'Anonymous Citizen' },
      email: { type: String, default: '' }
    },
    upvotes: {
      type: [String], // store user IDs or IP/session tokens
      default: []
    },
    comments: [commentSchema],
    statusHistory: [statusHistorySchema]
  },
  {
    timestamps: true
  }
);

// 2dsphere index for geospatial queries (e.g. $near, $geoWithin)
issueSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Issue', issueSchema);

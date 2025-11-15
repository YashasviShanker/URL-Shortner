const mongoose = require('mongoose');

const urlSchema = new mongoose.Schema({
  originalUrl: {
    type: String,
    required: true,
    trim: true
  },
  shortSlug: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  customAlias: {
    type: String,
    sparse: true,
    trim: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  isGuest: {
    type: Boolean,
    default: true
  },
  totalClicks: {
    type: Number,
    default: 0
  },
  uniqueClicks: {
    type: Number,
    default: 0
  },
  expiresAt: {
    type: Date,
    default: null
  },
  clickLimit: {
    type: Number,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  qrCode: {
    type: String,
    default: null
  }
});

// Indexes for performance
urlSchema.index({ shortSlug: 1 });
urlSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Url', urlSchema);


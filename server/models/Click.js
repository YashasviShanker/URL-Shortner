const mongoose = require('mongoose');

const clickSchema = new mongoose.Schema({
  urlId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Url',
    required: true,
    index: true
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  deviceType: {
    type: String,
    enum: ['mobile', 'desktop', 'tablet', 'unknown'],
    default: 'unknown'
  },
  browser: {
    type: String,
    default: 'unknown'
  },
  os: {
    type: String,
    default: 'unknown'
  },
  country: {
    type: String,
    default: 'unknown'
  },
  city: {
    type: String,
    default: 'unknown'
  },
  referrer: {
    type: String,
    default: 'direct'
  },
  ipAddress: {
    type: String,
    default: null
  },
  userAgent: {
    type: String,
    default: null
  },
  isUnique: {
    type: Boolean,
    default: true
  }
});

// Indexes for analytics queries
clickSchema.index({ urlId: 1, timestamp: -1 });
clickSchema.index({ urlId: 1, country: 1 });
clickSchema.index({ urlId: 1, deviceType: 1 });

module.exports = mongoose.model('Click', clickSchema);


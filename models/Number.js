const mongoose = require('mongoose');

const smsCodeSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true
  },
  service: {
    type: String,
    required: true
  },
  receivedAt: {
    type: Date,
    default: Date.now
  },
  used: {
    type: Boolean,
    default: false
  }
}, { _id: true });

const numberSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  phoneNumber: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true
  },
  activationId: {
    type: String,
    required: [true, 'Activation ID is required'],
    unique: true,
    index: true
  },
  service: {
    code: {
      type: String,
      required: [true, 'Service code is required'],
      enum: ['wa', 'tg', 'ig', 'fb', 'tw', 'tt', 'other']
    },
    name: {
      type: String,
      required: [true, 'Service name is required']
    },
    price: {
      type: Number,
      required: [true, 'Service price is required'],
      min: [0, 'Price cannot be negative']
    }
  },
  country: {
    code: {
      type: String,
      default: 'US'
    },
    name: {
      type: String,
      default: 'United States'
    }
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'expired', 'cancelled', 'failed'],
    default: 'active',
    index: true
  },
  smsCodes: [smsCodeSchema],
  purchaseDetails: {
    purchasedAt: {
      type: Date,
      default: Date.now,
      index: true
    },
    expiresAt: {
      type: Date,
      required: true,
      index: true
    },
    areas: String, // Optional area code for US numbers
    transactionId: String
  },
  blissDigitals: {
    activationId: {
      type: String,
      required: true
    },
    lastStatusCheck: {
      type: Date,
      default: Date.now
    },
    statusCheckCount: {
      type: Number,
      default: 0
    }
  },
  analytics: {
    firstSmsAt: Date,
    lastSmsAt: Date,
    totalSmsReceived: {
      type: Number,
      default: 0
    },
    averageResponseTime: Number, // in seconds
    successRate: Number
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
numberSchema.index({ user: 1, status: 1 });
numberSchema.index({ 'purchaseDetails.expiresAt': 1 });
numberSchema.index({ 'purchaseDetails.purchasedAt': -1 });
numberSchema.index({ activationId: 1 });

// Virtual for checking if number is expired
numberSchema.virtual('isExpired').get(function() {
  return this.purchaseDetails.expiresAt < new Date();
});

// Virtual for time remaining
numberSchema.virtual('timeRemaining').get(function() {
  const now = new Date();
  const expires = this.purchaseDetails.expiresAt;
  
  if (expires <= now) return 0;
  
  return Math.floor((expires - now) / 1000); // Return seconds remaining
});

// Virtual for formatted time remaining
numberSchema.virtual('timeRemainingFormatted').get(function() {
  const seconds = this.timeRemaining;
  
  if (seconds <= 0) return 'Expired';
  
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
});

// Pre-save middleware to set expiration time
numberSchema.pre('save', function(next) {
  // Set expiration time to 20 minutes from purchase if not already set
  if (this.isNew && !this.purchaseDetails.expiresAt) {
    this.purchaseDetails.expiresAt = new Date(Date.now() + 20 * 60 * 1000); // 20 minutes
  }
  next();
});

// Instance method to add SMS code
numberSchema.methods.addSmsCode = function(code, service) {
  const smsCode = {
    code: code,
    service: service || this.service.name,
    receivedAt: new Date()
  };
  
  this.smsCodes.push(smsCode);
  this.analytics.totalSmsReceived = this.smsCodes.length;
  this.analytics.lastSmsAt = new Date();
  
  if (!this.analytics.firstSmsAt) {
    this.analytics.firstSmsAt = new Date();
    
    // Calculate response time (time from purchase to first SMS)
    const responseTime = (this.analytics.firstSmsAt - this.purchaseDetails.purchasedAt) / 1000;
    this.analytics.averageResponseTime = responseTime;
  }
  
  // Update status to completed if we received SMS
  if (this.status === 'active') {
    this.status = 'completed';
  }
  
  return this.save();
};

// Instance method to check if number can receive SMS
numberSchema.methods.canReceiveSms = function() {
  return this.status === 'active' && !this.isExpired;
};

// Static method to find active numbers for a user
numberSchema.statics.findActiveByUser = function(userId) {
  return this.find({
    user: userId,
    status: { $in: ['active', 'completed'] },
    'purchaseDetails.expiresAt': { $gt: new Date() }
  }).sort({ 'purchaseDetails.purchasedAt': -1 });
};

// Static method to find expired numbers that need cleanup
numberSchema.statics.findExpired = function() {
  return this.find({
    status: { $in: ['active', 'completed'] },
    'purchaseDetails.expiresAt': { $lt: new Date() }
  });
};

// Static method to get user statistics
numberSchema.statics.getUserStats = function(userId) {
  return this.aggregate([
    { $match: { user: mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: null,
        totalNumbers: { $sum: 1 },
        successfulVerifications: {
          $sum: { $cond: [{ $gt: ['$analytics.totalSmsReceived', 0] }, 1, 0] }
        },
        failedVerifications: {
          $sum: { $cond: [{ $eq: ['$analytics.totalSmsReceived', 0] }, 1, 0] }
        },
        totalSpent: { $sum: '$service.price' },
        averageResponseTime: { $avg: '$analytics.averageResponseTime' }
      }
    }
  ]);
};

module.exports = mongoose.model('Number', numberSchema);
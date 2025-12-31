const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: [
      'fund_wallet',      // Adding money to wallet
      'purchase_number',  // Buying a virtual number
      'refund',          // Refund for cancelled number
      'admin_credit',    // Admin adding credit
      'admin_debit',     // Admin removing credit
      'bonus',           // Promotional bonus
      'withdrawal'       // Money withdrawal (future feature)
    ],
    required: true,
    index: true
  },
  amount: {
    type: Number,
    required: [true, 'Transaction amount is required'],
    validate: {
      validator: function(value) {
        return value !== 0;
      },
      message: 'Transaction amount cannot be zero'
    }
  },
  currency: {
    type: String,
    default: 'NGN',
    enum: ['NGN', 'USD', 'EUR', 'GBP']
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'cancelled', 'processing'],
    default: 'pending',
    index: true
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  reference: {
    type: String,
    unique: true,
    required: false, // Will be generated in pre-save hook
    index: true
  },
  metadata: {
    // For fund_wallet transactions
    paymentMethod: {
      type: String,
      enum: ['paystack', 'flutterwave', 'bank_transfer', 'admin', 'bonus']
    },
    paymentReference: String,
    paymentGatewayResponse: mongoose.Schema.Types.Mixed,
    
    // For purchase_number transactions
    numberPurchase: {
      activationId: String,
      phoneNumber: String,
      serviceCode: String,
      serviceName: String
    },
    
    // For refund transactions
    originalTransaction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Transaction'
    },
    refundReason: String,
    
    // Admin transactions
    adminUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    adminNote: String,
    
    // Additional metadata
    ipAddress: String,
    userAgent: String,
    location: {
      country: String,
      city: String,
      timezone: String
    }
  },
  balanceAfter: {
    type: Number,
    required: true,
    min: [0, 'Balance cannot be negative']
  },
  fees: {
    amount: {
      type: Number,
      default: 0,
      min: [0, 'Fee amount cannot be negative']
    },
    percentage: {
      type: Number,
      default: 0,
      min: [0, 'Fee percentage cannot be negative'],
      max: [100, 'Fee percentage cannot exceed 100%']
    },
    description: String
  },
  processedAt: Date,
  failureReason: String,
  retryCount: {
    type: Number,
    default: 0,
    max: [5, 'Maximum retry count is 5']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
transactionSchema.index({ user: 1, createdAt: -1 });
transactionSchema.index({ type: 1, status: 1 });
transactionSchema.index({ reference: 1 });
transactionSchema.index({ status: 1, createdAt: -1 });
transactionSchema.index({ 'metadata.paymentReference': 1 });

// Virtual for net amount (amount after fees)
transactionSchema.virtual('netAmount').get(function() {
  if (this.amount > 0) {
    // For credits, subtract fees
    return this.amount - this.fees.amount;
  } else {
    // For debits, fees are already included
    return this.amount;
  }
});

// Virtual for transaction direction
transactionSchema.virtual('direction').get(function() {
  return this.amount > 0 ? 'credit' : 'debit';
});

// Virtual for formatted amount
transactionSchema.virtual('formattedAmount').get(function() {
  const formatter = new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: this.currency || 'NGN'
  });
  return formatter.format(Math.abs(this.amount));
});

// Pre-save middleware to generate reference if not provided
transactionSchema.pre('save', function(next) {
  if (this.isNew && !this.reference) {
    // Generate unique reference
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    this.reference = `TXN_${timestamp}_${random}`.toUpperCase();
  }
  
  // Set processedAt when status changes to completed
  if (this.isModified('status') && this.status === 'completed' && !this.processedAt) {
    this.processedAt = new Date();
  }
  
  next();
});

// Pre-validate middleware to ensure reference is set
transactionSchema.pre('validate', function(next) {
  if (this.isNew && !this.reference) {
    // Generate unique reference before validation
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    this.reference = `TXN_${timestamp}_${random}`.toUpperCase();
  }
  next();
});

// Instance method to complete transaction
transactionSchema.methods.complete = function(balanceAfter, metadata = {}) {
  this.status = 'completed';
  this.balanceAfter = balanceAfter;
  this.processedAt = new Date();
  
  // Merge additional metadata
  if (metadata) {
    this.metadata = { ...this.metadata, ...metadata };
  }
  
  return this.save();
};

// Instance method to fail transaction
transactionSchema.methods.fail = function(reason, metadata = {}) {
  this.status = 'failed';
  this.failureReason = reason;
  this.processedAt = new Date();
  
  // Merge additional metadata
  if (metadata) {
    this.metadata = { ...this.metadata, ...metadata };
  }
  
  return this.save();
};

// Instance method to retry transaction
transactionSchema.methods.retry = function() {
  if (this.retryCount >= 5) {
    throw new Error('Maximum retry count exceeded');
  }
  
  this.retryCount += 1;
  this.status = 'pending';
  this.failureReason = undefined;
  
  return this.save();
};

// Static method to get user transaction summary
transactionSchema.statics.getUserSummary = function(userId, startDate, endDate) {
  const matchStage = {
    user: mongoose.Types.ObjectId(userId),
    status: 'completed'
  };
  
  if (startDate || endDate) {
    matchStage.createdAt = {};
    if (startDate) matchStage.createdAt.$gte = new Date(startDate);
    if (endDate) matchStage.createdAt.$lte = new Date(endDate);
  }
  
  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$type',
        count: { $sum: 1 },
        totalAmount: { $sum: '$amount' },
        avgAmount: { $avg: '$amount' }
      }
    },
    {
      $group: {
        _id: null,
        transactions: {
          $push: {
            type: '$_id',
            count: '$count',
            totalAmount: '$totalAmount',
            avgAmount: '$avgAmount'
          }
        },
        totalTransactions: { $sum: '$count' },
        netAmount: { $sum: '$totalAmount' }
      }
    }
  ]);
};

// Static method to find transactions by reference
transactionSchema.statics.findByReference = function(reference) {
  return this.findOne({ reference: reference.toUpperCase() });
};

// Static method to get recent transactions
transactionSchema.statics.getRecent = function(limit = 10, status = null) {
  const query = status ? { status } : {};
  return this.find(query)
    .populate('user', 'firstName lastName email')
    .sort({ createdAt: -1 })
    .limit(limit);
};

module.exports = mongoose.model('Transaction', transactionSchema);
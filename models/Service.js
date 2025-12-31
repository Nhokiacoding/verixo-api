const mongoose = require('mongoose');

const servicePricingSchema = new mongoose.Schema({
  country: {
    type: String,
    required: true,
    default: 'US'
  },
  price: {
    type: Number,
    required: true,
    min: [0, 'Price cannot be negative']
  },
  currency: {
    type: String,
    default: 'NGN'
  },
  markup: {
    type: Number,
    default: 0,
    min: [0, 'Markup cannot be negative']
  }
}, { _id: false });

const serviceSchema = new mongoose.Schema({
  code: {
    type: String,
    required: [true, 'Service code is required'],
    unique: true,
    uppercase: true,
    trim: true,
    index: true
  },
  name: {
    type: String,
    required: [true, 'Service name is required'],
    trim: true,
    maxlength: [100, 'Service name cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  icon: {
    type: String,
    default: '📱'
  },
  category: {
    type: String,
    enum: ['social', 'messaging', 'email', 'finance', 'gaming', 'other'],
    default: 'social'
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'maintenance', 'deprecated'],
    default: 'active',
    index: true
  },
  pricing: [servicePricingSchema],
  blissDigitals: {
    serviceCode: {
      type: String,
      required: true
    },
    basePrice: {
      type: Number,
      required: true,
      min: [0, 'Base price cannot be negative']
    },
    lastPriceUpdate: {
      type: Date,
      default: Date.now
    },
    available: {
      type: Boolean,
      default: true
    },
    stock: {
      type: Number,
      default: 100,
      min: [0, 'Stock cannot be negative']
    }
  },
  settings: {
    popular: {
      type: Boolean,
      default: false
    },
    featured: {
      type: Boolean,
      default: false
    },
    minPrice: {
      type: Number,
      default: 100
    },
    maxPrice: {
      type: Number,
      default: 10000
    },
    successRate: {
      type: Number,
      default: 98.5,
      min: [0, 'Success rate cannot be negative'],
      max: [100, 'Success rate cannot exceed 100%']
    },
    averageDeliveryTime: {
      type: Number, // in seconds
      default: 120
    }
  },
  analytics: {
    totalPurchases: {
      type: Number,
      default: 0
    },
    successfulDeliveries: {
      type: Number,
      default: 0
    },
    failedDeliveries: {
      type: Number,
      default: 0
    },
    totalRevenue: {
      type: Number,
      default: 0
    },
    averageRating: {
      type: Number,
      default: 0,
      min: [0, 'Rating cannot be negative'],
      max: [5, 'Rating cannot exceed 5']
    },
    lastPurchase: Date
  },
  metadata: {
    supportedCountries: [{
      type: String,
      default: ['US']
    }],
    tags: [String],
    externalLinks: {
      website: String,
      documentation: String,
      support: String
    },
    requirements: [String],
    limitations: [String]
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
serviceSchema.index({ code: 1 });
serviceSchema.index({ status: 1 });
serviceSchema.index({ 'settings.popular': 1 });
serviceSchema.index({ 'settings.featured': 1 });
serviceSchema.index({ 'blissDigitals.available': 1 });

// Virtual for current price (default country pricing)
serviceSchema.virtual('currentPrice').get(function() {
  const defaultPricing = this.pricing.find(p => p.country === 'US');
  return defaultPricing ? defaultPricing.price : this.blissDigitals.basePrice;
});

// Virtual for availability status
serviceSchema.virtual('availability').get(function() {
  if (!this.blissDigitals.available || this.status !== 'active') {
    return 'unavailable';
  }
  
  if (this.blissDigitals.stock <= 10) {
    return 'limited';
  }
  
  return 'available';
});

// Virtual for calculated success rate
serviceSchema.virtual('calculatedSuccessRate').get(function() {
  const total = this.analytics.successfulDeliveries + this.analytics.failedDeliveries;
  if (total === 0) return this.settings.successRate;
  
  return (this.analytics.successfulDeliveries / total) * 100;
});

// Pre-save middleware to update pricing
serviceSchema.pre('save', function(next) {
  // Ensure default US pricing exists
  if (this.isNew || this.isModified('blissDigitals.basePrice')) {
    const usPricing = this.pricing.find(p => p.country === 'US');
    
    if (!usPricing) {
      this.pricing.push({
        country: 'US',
        price: this.blissDigitals.basePrice,
        currency: 'NGN',
        markup: 0
      });
    } else {
      usPricing.price = this.blissDigitals.basePrice + usPricing.markup;
    }
  }
  
  next();
});

// Instance method to update price
serviceSchema.methods.updatePrice = function(country, newPrice, markup = 0) {
  const pricingIndex = this.pricing.findIndex(p => p.country === country);
  
  if (pricingIndex !== -1) {
    this.pricing[pricingIndex].price = newPrice;
    this.pricing[pricingIndex].markup = markup;
  } else {
    this.pricing.push({
      country,
      price: newPrice,
      currency: 'NGN',
      markup
    });
  }
  
  this.blissDigitals.lastPriceUpdate = new Date();
  return this.save();
};

// Instance method to get price for country
serviceSchema.methods.getPriceForCountry = function(country = 'US') {
  const pricing = this.pricing.find(p => p.country === country);
  return pricing ? pricing.price : this.blissDigitals.basePrice;
};

// Instance method to record purchase
serviceSchema.methods.recordPurchase = function(amount, successful = true) {
  this.analytics.totalPurchases += 1;
  this.analytics.totalRevenue += amount;
  this.analytics.lastPurchase = new Date();
  
  if (successful) {
    this.analytics.successfulDeliveries += 1;
  } else {
    this.analytics.failedDeliveries += 1;
  }
  
  // Update stock
  if (this.blissDigitals.stock > 0) {
    this.blissDigitals.stock -= 1;
  }
  
  return this.save();
};

// Instance method to update availability
serviceSchema.methods.updateAvailability = function(available, stock = null) {
  this.blissDigitals.available = available;
  
  if (stock !== null) {
    this.blissDigitals.stock = stock;
  }
  
  return this.save();
};

// Static method to get active services
serviceSchema.statics.getActive = function() {
  return this.find({
    status: 'active',
    'blissDigitals.available': true
  }).sort({ 'settings.popular': -1, name: 1 });
};

// Static method to get popular services
serviceSchema.statics.getPopular = function(limit = 6) {
  return this.find({
    status: 'active',
    'blissDigitals.available': true,
    'settings.popular': true
  }).sort({ 'analytics.totalPurchases': -1 }).limit(limit);
};

// Static method to search services
serviceSchema.statics.search = function(query) {
  return this.find({
    status: 'active',
    $or: [
      { name: { $regex: query, $options: 'i' } },
      { description: { $regex: query, $options: 'i' } },
      { code: { $regex: query, $options: 'i' } },
      { 'metadata.tags': { $in: [new RegExp(query, 'i')] } }
    ]
  });
};

// Static method to get service analytics
serviceSchema.statics.getAnalytics = function(startDate, endDate) {
  const matchStage = { status: 'active' };
  
  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalServices: { $sum: 1 },
        totalPurchases: { $sum: '$analytics.totalPurchases' },
        totalRevenue: { $sum: '$analytics.totalRevenue' },
        avgSuccessRate: { $avg: '$settings.successRate' },
        popularServices: {
          $push: {
            $cond: [
              { $eq: ['$settings.popular', true] },
              { name: '$name', purchases: '$analytics.totalPurchases' },
              null
            ]
          }
        }
      }
    }
  ]);
};

module.exports = mongoose.model('Service', serviceSchema);
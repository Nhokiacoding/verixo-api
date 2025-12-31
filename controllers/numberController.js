const { validationResult } = require('express-validator');
const Number = require('../models/Number');
const Service = require('../models/Service');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const blissDigitalsService = require('../services/blissDigitalsService');
const { 
  asyncHandler, 
  ValidationError, 
  NotFoundError, 
  InsufficientFundsError,
  ServiceUnavailableError,
  NumberExpiredError
} = require('../middleware/errorHandler');

/**
 * Purchase a virtual number
 * POST /api/numbers/purchase
 */
const purchaseNumber = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ValidationError(errors.array()[0].msg);
  }

  const { serviceCode, areas } = req.body;
  const userId = req.user._id;

  // Get service details
  const service = await Service.findOne({ 
    code: serviceCode.toUpperCase(),
    status: 'active' 
  });

  if (!service) {
    throw new NotFoundError('Service not found');
  }

  if (!service.blissDigitals.available) {
    throw new ServiceUnavailableError('Service is currently unavailable');
  }

  // Check user balance
  const user = await User.findById(userId);
  const servicePrice = service.currentPrice;

  if (user.wallet.balance < servicePrice) {
    throw new InsufficientFundsError(`Insufficient balance. Required: ₦${servicePrice}, Available: ₦${user.wallet.balance}`);
  }

  try {
    // Purchase number from BlissDigitals API
    const purchaseResult = await blissDigitalsService.purchaseNumber(
      service.blissDigitals.serviceCode,
      areas
    );

    // Create transaction record
    const transaction = new Transaction({
      user: userId,
      type: 'purchase_number',
      amount: -servicePrice,
      currency: 'NGN',
      description: `Purchased ${service.name} number`,
      status: 'completed',
      balanceAfter: user.wallet.balance - servicePrice,
      metadata: {
        numberPurchase: {
          activationId: purchaseResult.activationId,
          phoneNumber: purchaseResult.number,
          serviceCode: service.code,
          serviceName: service.name
        }
      }
    });

    await transaction.save();

    // Update user wallet
    user.wallet.balance -= servicePrice;
    user.wallet.totalSpent += servicePrice;
    await user.save();

    // Create number record
    const number = new Number({
      user: userId,
      phoneNumber: purchaseResult.number,
      activationId: purchaseResult.activationId,
      service: {
        code: service.code,
        name: service.name,
        price: servicePrice
      },
      country: {
        code: 'US',
        name: 'United States'
      },
      purchaseDetails: {
        areas: areas,
        transactionId: transaction._id
      },
      blissDigitals: {
        activationId: purchaseResult.activationId
      }
    });

    await number.save();

    // Update service analytics
    await service.recordPurchase(servicePrice, true);

    res.status(201).json({
      success: true,
      message: 'Number purchased successfully',
      data: {
        number: {
          id: number._id,
          phoneNumber: number.phoneNumber,
          activationId: number.activationId,
          service: number.service,
          country: number.country,
          status: number.status,
          expiresAt: number.purchaseDetails.expiresAt,
          timeRemaining: number.timeRemaining
        },
        transaction: {
          id: transaction._id,
          reference: transaction.reference,
          amount: transaction.amount,
          balanceAfter: transaction.balanceAfter
        }
      }
    });
  } catch (error) {
    console.error('Error purchasing number:', error);
    
    if (error.message.includes('insufficient')) {
      throw new InsufficientFundsError(error.message);
    } else if (error.message.includes('unavailable')) {
      throw new ServiceUnavailableError(error.message);
    }
    
    throw error;
  }
});

/**
 * Get user's active numbers
 * GET /api/numbers/active
 */
const getActiveNumbers = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  
  const numbers = await Number.findActiveByUser(userId)
    .populate('service')
    .sort({ 'purchaseDetails.purchasedAt': -1 });

  // Check for expired numbers and update status
  const now = new Date();
  const expiredNumbers = numbers.filter(num => num.purchaseDetails.expiresAt <= now && num.status === 'active');
  
  if (expiredNumbers.length > 0) {
    await Number.updateMany(
      { 
        _id: { $in: expiredNumbers.map(n => n._id) },
        status: 'active'
      },
      { status: 'expired' }
    );
  }

  res.json({
    success: true,
    data: {
      numbers: numbers.map(number => ({
        id: number._id,
        phoneNumber: number.phoneNumber,
        activationId: number.activationId,
        service: number.service,
        country: number.country,
        status: number.isExpired ? 'expired' : number.status,
        smsCodes: number.smsCodes,
        purchasedAt: number.purchaseDetails.purchasedAt,
        expiresAt: number.purchaseDetails.expiresAt,
        timeRemaining: number.timeRemaining,
        timeRemainingFormatted: number.timeRemainingFormatted
      })),
      total: numbers.length
    }
  });
});

/**
 * Get SMS codes for a specific number
 * GET /api/numbers/:id/codes
 */
const getSMSCodes = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;

  const number = await Number.findOne({ 
    _id: id, 
    user: userId 
  });

  if (!number) {
    throw new NotFoundError('Number not found');
  }

  // Check for new SMS codes from BlissDigitals
  try {
    const smsResult = await blissDigitalsService.checkSmsStatus(number.blissDigitals.activationId);
    
    if (smsResult.status === 'done' && smsResult.code) {
      // Check if this code already exists
      const existingCode = number.smsCodes.find(sms => sms.code === smsResult.code);
      
      if (!existingCode) {
        await number.addSmsCode(smsResult.code, number.service.name);
      }
    }
    
    // Update last status check
    number.blissDigitals.lastStatusCheck = new Date();
    number.blissDigitals.statusCheckCount += 1;
    await number.save();
  } catch (error) {
    console.error('Error checking SMS status:', error);
  }

  res.json({
    success: true,
    data: {
      number: {
        id: number._id,
        phoneNumber: number.phoneNumber,
        service: number.service,
        status: number.status
      },
      smsCodes: number.smsCodes.map(sms => ({
        id: sms._id,
        code: sms.code,
        service: sms.service,
        receivedAt: sms.receivedAt,
        used: sms.used
      })),
      total: number.smsCodes.length
    }
  });
});

/**
 * Cancel a number and get refund
 * DELETE /api/numbers/:id/cancel
 */
const cancelNumber = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;

  const number = await Number.findOne({ 
    _id: id, 
    user: userId 
  });

  if (!number) {
    throw new NotFoundError('Number not found');
  }

  if (number.status === 'cancelled') {
    throw new ValidationError('Number is already cancelled');
  }

  if (number.isExpired) {
    throw new NumberExpiredError('Cannot cancel expired number');
  }

  try {
    // Cancel order with BlissDigitals
    await blissDigitalsService.cancelOrder(number.blissDigitals.activationId);

    // Process refund only if no SMS was received
    let refundAmount = 0;
    if (number.smsCodes.length === 0) {
      refundAmount = number.service.price;
      
      // Create refund transaction
      const refundTransaction = new Transaction({
        user: userId,
        type: 'refund',
        amount: refundAmount,
        currency: 'NGN',
        description: `Refund for cancelled ${number.service.name} number`,
        status: 'completed',
        balanceAfter: req.user.wallet.balance + refundAmount,
        metadata: {
          originalTransaction: number.purchaseDetails.transactionId,
          refundReason: 'Number cancelled by user',
          numberPurchase: {
            activationId: number.activationId,
            phoneNumber: number.phoneNumber,
            serviceCode: number.service.code,
            serviceName: number.service.name
          }
        }
      });

      await refundTransaction.save();

      // Update user wallet
      const user = await User.findById(userId);
      user.wallet.balance += refundAmount;
      user.wallet.totalSpent -= refundAmount;
      await user.save();
    }

    // Update number status
    number.status = 'cancelled';
    await number.save();

    res.json({
      success: true,
      message: 'Number cancelled successfully',
      data: {
        number: {
          id: number._id,
          phoneNumber: number.phoneNumber,
          status: number.status
        },
        refund: {
          amount: refundAmount,
          processed: refundAmount > 0,
          reason: refundAmount === 0 ? 'SMS already received' : 'No SMS received'
        }
      }
    });
  } catch (error) {
    console.error('Error cancelling number:', error);
    throw new ServiceUnavailableError('Failed to cancel number. Please try again.');
  }
});

/**
 * Get number details
 * GET /api/numbers/:id
 */
const getNumberDetails = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;

  const number = await Number.findOne({ 
    _id: id, 
    user: userId 
  }).populate('user', 'firstName lastName email');

  if (!number) {
    throw new NotFoundError('Number not found');
  }

  res.json({
    success: true,
    data: {
      number: {
        id: number._id,
        phoneNumber: number.phoneNumber,
        activationId: number.activationId,
        service: number.service,
        country: number.country,
        status: number.isExpired ? 'expired' : number.status,
        smsCodes: number.smsCodes,
        purchaseDetails: number.purchaseDetails,
        analytics: number.analytics,
        timeRemaining: number.timeRemaining,
        timeRemainingFormatted: number.timeRemainingFormatted,
        canReceiveSms: number.canReceiveSms()
      }
    }
  });
});

/**
 * Get user's number history
 * GET /api/numbers/history
 */
const getNumberHistory = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { page = 1, limit = 10, status, service } = req.query;
  
  const query = { user: userId };
  
  if (status) {
    query.status = status;
  }
  
  if (service) {
    query['service.code'] = service.toUpperCase();
  }

  const options = {
    page: parseInt(page),
    limit: parseInt(limit),
    sort: { 'purchaseDetails.purchasedAt': -1 }
  };

  const numbers = await Number.find(query)
    .sort(options.sort)
    .limit(options.limit * options.page)
    .skip((options.page - 1) * options.limit);

  const total = await Number.countDocuments(query);

  res.json({
    success: true,
    data: {
      numbers: numbers.map(number => ({
        id: number._id,
        phoneNumber: number.phoneNumber,
        service: number.service,
        country: number.country,
        status: number.status,
        smsCount: number.smsCodes.length,
        purchasedAt: number.purchaseDetails.purchasedAt,
        expiresAt: number.purchaseDetails.expiresAt
      })),
      pagination: {
        page: options.page,
        limit: options.limit,
        total,
        pages: Math.ceil(total / options.limit)
      }
    }
  });
});

/**
 * Get user's recent purchases (last 10 purchases)
 * GET /api/numbers/recent
 */
const getRecentPurchases = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  
  // Ensure user can only access their own data
  const numbers = await Number.find({ 
    user: userId // This ensures data isolation
  })
    .sort({ 'purchaseDetails.purchasedAt': -1 })
    .limit(10)
    .select('phoneNumber service country status smsCodes purchaseDetails analytics');

  // Only return purchases if user has actually made some
  const purchases = numbers.map(number => ({
    id: number._id,
    phoneNumber: number.phoneNumber,
    service: number.service.name,
    serviceIcon: getServiceIcon(number.service.code),
    country: number.country.name,
    countryFlag: getCountryFlag(number.country.code),
    price: number.service.price,
    status: number.isExpired ? 'expired' : number.status,
    smsReceived: number.smsCodes.length > 0,
    codes: number.smsCodes.map(sms => ({
      id: sms._id,
      code: sms.code,
      receivedAt: sms.receivedAt
    })),
    purchasedAt: number.purchaseDetails.purchasedAt,
    expiresAt: number.purchaseDetails.expiresAt
  }));

  res.json({
    success: true,
    data: {
      purchases,
      total: purchases.length,
      userId: userId.toString() // For debugging - remove in production
    }
  });
});

/**
 * Get user's number statistics
 * GET /api/numbers/stats
 */
const getNumberStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  
  const stats = await Number.getUserStats(userId);
  
  res.json({
    success: true,
    data: {
      stats: stats[0] || {
        totalNumbers: 0,
        successfulVerifications: 0,
        failedVerifications: 0,
        totalSpent: 0,
        averageResponseTime: 0
      }
    }
  });
});

// Helper functions for UI display
const getServiceIcon = (serviceCode) => {
  const icons = {
    'WA': '📱',
    'TG': '✈️',
    'SG': '🔒',
    'FB': '📘',
    'IG': '📷',
    'TW': '🐦',
    'GO': '🔍',
    'YT': '📺',
    'LI': '💼',
    'VK': '🌐'
  };
  return icons[serviceCode] || '📱';
};

const getCountryFlag = (countryCode) => {
  const flags = {
    'US': '🇺🇸',
    'GB': '🇬🇧',
    'DE': '🇩🇪',
    'FR': '🇫🇷',
    'CA': '🇨🇦',
    'AU': '🇦🇺',
    'NL': '🇳🇱',
    'SE': '🇸🇪',
    'NO': '🇳🇴',
    'DK': '🇩🇰'
  };
  return flags[countryCode] || '🌍';
};

module.exports = {
  purchaseNumber,
  getActiveNumbers,
  getSMSCodes,
  cancelNumber,
  getNumberDetails,
  getNumberHistory,
  getNumberStats,
  getRecentPurchases
};
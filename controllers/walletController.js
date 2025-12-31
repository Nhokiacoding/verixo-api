const { validationResult } = require('express-validator');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { 
  asyncHandler, 
  ValidationError, 
  NotFoundError, 
  InsufficientFundsError 
} = require('../middleware/errorHandler');

/**
 * Get user wallet balance and summary
 * GET /api/wallet/balance
 */
const getWalletBalance = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  
  const user = await User.findById(userId).select('wallet');
  
  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Get recent transactions
  const recentTransactions = await Transaction.find({ 
    user: userId,
    status: 'completed'
  })
    .sort({ createdAt: -1 })
    .limit(5)
    .select('type amount description createdAt reference');

  res.json({
    success: true,
    data: {
      wallet: {
        balance: user.wallet.balance,
        totalSpent: user.wallet.totalSpent,
        totalFunded: user.wallet.totalFunded
      },
      recentTransactions: recentTransactions.map(tx => ({
        id: tx._id,
        type: tx.type,
        amount: tx.amount,
        description: tx.description,
        date: tx.createdAt,
        reference: tx.reference
      }))
    }
  });
});

/**
 * Get wallet transaction history
 * GET /api/wallet/transactions
 */
const getTransactionHistory = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ValidationError(errors.array()[0].msg);
  }

  const userId = req.user._id;
  const { page = 1, limit = 20, type, status, startDate, endDate } = req.query;
  
  // Build query
  const query = { user: userId };
  
  if (type) {
    query.type = type;
  }
  
  if (status) {
    query.status = status;
  }
  
  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(startDate);
    if (endDate) query.createdAt.$lte = new Date(endDate);
  }

  // Execute query with pagination
  const options = {
    page: parseInt(page),
    limit: parseInt(limit),
    sort: { createdAt: -1 }
  };

  const transactions = await Transaction.find(query)
    .sort(options.sort)
    .limit(options.limit)
    .skip((options.page - 1) * options.limit)
    .select('type amount currency status description reference balanceAfter createdAt metadata');

  const total = await Transaction.countDocuments(query);

  res.json({
    success: true,
    data: {
      transactions: transactions.map(tx => ({
        id: tx._id,
        type: tx.type,
        amount: tx.amount,
        currency: tx.currency,
        status: tx.status,
        description: tx.description,
        reference: tx.reference,
        balanceAfter: tx.balanceAfter,
        date: tx.createdAt,
        direction: tx.amount > 0 ? 'credit' : 'debit',
        metadata: tx.metadata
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
 * Get wallet statistics
 * GET /api/wallet/stats
 */
const getWalletStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { period = '30d' } = req.query;
  
  // Calculate date range based on period
  let startDate = new Date();
  switch (period) {
    case '7d':
      startDate.setDate(startDate.getDate() - 7);
      break;
    case '30d':
      startDate.setDate(startDate.getDate() - 30);
      break;
    case '90d':
      startDate.setDate(startDate.getDate() - 90);
      break;
    case '1y':
      startDate.setFullYear(startDate.getFullYear() - 1);
      break;
    default:
      startDate.setDate(startDate.getDate() - 30);
  }

  // Get transaction summary
  const summary = await Transaction.getUserSummary(userId, startDate, new Date());
  
  // Get spending by category
  const spendingByCategory = await Transaction.aggregate([
    {
      $match: {
        user: userId,
        status: 'completed',
        amount: { $lt: 0 }, // Only debits
        createdAt: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: '$type',
        totalAmount: { $sum: { $abs: '$amount' } },
        count: { $sum: 1 }
      }
    },
    {
      $sort: { totalAmount: -1 }
    }
  ]);

  // Get daily spending trend
  const dailyTrend = await Transaction.aggregate([
    {
      $match: {
        user: userId,
        status: 'completed',
        createdAt: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          day: { $dayOfMonth: '$createdAt' }
        },
        totalCredits: {
          $sum: { $cond: [{ $gt: ['$amount', 0] }, '$amount', 0] }
        },
        totalDebits: {
          $sum: { $cond: [{ $lt: ['$amount', 0] }, { $abs: '$amount' }, 0] }
        },
        netAmount: { $sum: '$amount' }
      }
    },
    {
      $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
    }
  ]);

  res.json({
    success: true,
    data: {
      period,
      summary: summary[0] || {
        transactions: [],
        totalTransactions: 0,
        netAmount: 0
      },
      spendingByCategory,
      dailyTrend: dailyTrend.map(day => ({
        date: new Date(day._id.year, day._id.month - 1, day._id.day),
        credits: day.totalCredits,
        debits: day.totalDebits,
        net: day.netAmount
      }))
    }
  });
});

/**
 * Fund wallet (initiate payment)
 * POST /api/wallet/fund
 */
const fundWallet = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ValidationError(errors.array()[0].msg);
  }

  const { amount, paymentMethod, currency = 'NGN' } = req.body;
  const userId = req.user._id;

  // Create pending transaction
  const transaction = new Transaction({
    user: userId,
    type: 'fund_wallet',
    amount: amount,
    currency: currency,
    status: 'pending',
    description: `Wallet funding via ${paymentMethod}`,
    balanceAfter: req.user.wallet.balance, // Will be updated when payment is confirmed
    metadata: {
      paymentMethod: paymentMethod,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    }
  });

  await transaction.save();

  // In a real implementation, you would integrate with payment gateways here
  // For now, we'll return the transaction details for frontend processing
  res.status(201).json({
    success: true,
    message: 'Payment initiated successfully',
    data: {
      transaction: {
        id: transaction._id,
        reference: transaction.reference,
        amount: transaction.amount,
        currency: transaction.currency,
        status: transaction.status,
        paymentMethod: paymentMethod
      },
      // Payment gateway URLs would be returned here
      paymentUrl: null // This would be populated by payment gateway integration
    }
  });
});

/**
 * Confirm payment (webhook handler)
 * POST /api/wallet/confirm-payment
 */
const confirmPayment = asyncHandler(async (req, res) => {
  const { reference, status, paymentReference, gatewayResponse } = req.body;

  const transaction = await Transaction.findByReference(reference);
  
  if (!transaction) {
    throw new NotFoundError('Transaction not found');
  }

  if (transaction.status !== 'pending') {
    throw new ValidationError('Transaction is not pending');
  }

  const user = await User.findById(transaction.user);
  
  if (!user) {
    throw new NotFoundError('User not found');
  }

  if (status === 'success') {
    // Update user wallet
    user.wallet.balance += transaction.amount;
    user.wallet.totalFunded += transaction.amount;
    await user.save();

    // Complete transaction
    await transaction.complete(user.wallet.balance, {
      paymentReference,
      paymentGatewayResponse: gatewayResponse
    });

    res.json({
      success: true,
      message: 'Payment confirmed successfully',
      data: {
        transaction: {
          id: transaction._id,
          reference: transaction.reference,
          status: 'completed',
          balanceAfter: user.wallet.balance
        }
      }
    });
  } else {
    // Fail transaction
    await transaction.fail('Payment failed or cancelled', {
      paymentReference,
      paymentGatewayResponse: gatewayResponse
    });

    res.json({
      success: false,
      message: 'Payment failed',
      data: {
        transaction: {
          id: transaction._id,
          reference: transaction.reference,
          status: 'failed'
        }
      }
    });
  }
});

/**
 * Admin credit wallet
 * POST /api/wallet/admin-credit
 */
const adminCreditWallet = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ValidationError(errors.array()[0].msg);
  }

  const { userId, amount, note } = req.body;
  const adminId = req.user._id;

  // Check if admin
  if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
    throw new ValidationError('Insufficient permissions');
  }

  const user = await User.findById(userId);
  
  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Create credit transaction
  const transaction = new Transaction({
    user: userId,
    type: 'admin_credit',
    amount: amount,
    currency: 'NGN',
    status: 'completed',
    description: `Admin credit: ${note || 'Manual credit by admin'}`,
    balanceAfter: user.wallet.balance + amount,
    metadata: {
      adminUser: adminId,
      adminNote: note,
      paymentMethod: 'admin'
    }
  });

  await transaction.save();

  // Update user wallet
  user.wallet.balance += amount;
  user.wallet.totalFunded += amount;
  await user.save();

  res.json({
    success: true,
    message: 'Wallet credited successfully',
    data: {
      transaction: {
        id: transaction._id,
        reference: transaction.reference,
        amount: transaction.amount,
        balanceAfter: transaction.balanceAfter
      },
      user: {
        id: user._id,
        name: user.fullName,
        newBalance: user.wallet.balance
      }
    }
  });
});

module.exports = {
  getWalletBalance,
  getTransactionHistory,
  getWalletStats,
  fundWallet,
  confirmPayment,
  adminCreditWallet
};
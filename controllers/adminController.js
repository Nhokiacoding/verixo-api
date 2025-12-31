const { validationResult } = require('express-validator');
const User = require('../models/User');
const Number = require('../models/Number');
const Transaction = require('../models/Transaction');
const Service = require('../models/Service');
const { 
  asyncHandler, 
  ValidationError, 
  NotFoundError, 
  UnauthorizedError 
} = require('../middleware/errorHandler');

/**
 * Get admin dashboard statistics
 * GET /api/admin/dashboard
 */
const getDashboardStats = asyncHandler(async (req, res) => {
  // Check admin permissions
  if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
    throw new UnauthorizedError('Admin access required');
  }

  const { period = '30d' } = req.query;
  
  // Calculate date range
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
    default:
      startDate.setDate(startDate.getDate() - 30);
  }

  // Get user statistics
  const userStats = await User.aggregate([
    {
      $facet: {
        total: [{ $count: 'count' }],
        active: [{ $match: { status: 'active' } }, { $count: 'count' }],
        newUsers: [
          { $match: { createdAt: { $gte: startDate } } },
          { $count: 'count' }
        ],
        totalBalance: [
          { $group: { _id: null, total: { $sum: '$wallet.balance' } } }
        ]
      }
    }
  ]);

  // Get transaction statistics
  const transactionStats = await Transaction.aggregate([
    {
      $match: {
        status: 'completed',
        createdAt: { $gte: startDate }
      }
    },
    {
      $facet: {
        revenue: [
          {
            $match: { type: 'fund_wallet' }
          },
          {
            $group: { _id: null, total: { $sum: '$amount' } }
          }
        ],
        spending: [
          {
            $match: { type: 'purchase_number' }
          },
          {
            $group: { _id: null, total: { $sum: { $abs: '$amount' } } }
          }
        ],
        totalTransactions: [{ $count: 'count' }],
        byType: [
          {
            $group: {
              _id: '$type',
              count: { $sum: 1 },
              amount: { $sum: '$amount' }
            }
          }
        ]
      }
    }
  ]);

  // Get number statistics
  const numberStats = await Number.aggregate([
    {
      $match: {
        'purchaseDetails.purchasedAt': { $gte: startDate }
      }
    },
    {
      $facet: {
        total: [{ $count: 'count' }],
        successful: [
          { $match: { status: 'completed' } },
          { $count: 'count' }
        ],
        byService: [
          {
            $group: {
              _id: '$service.code',
              count: { $sum: 1 },
              revenue: { $sum: '$service.price' }
            }
          },
          { $sort: { count: -1 } }
        ],
        byStatus: [
          {
            $group: {
              _id: '$status',
              count: { $sum: 1 }
            }
          }
        ]
      }
    }
  ]);

  // Get service performance
  const serviceStats = await Service.find({ status: 'active' })
    .select('name code currentPrice analytics')
    .sort({ 'analytics.totalPurchases': -1 });

  res.json({
    success: true,
    data: {
      period,
      users: {
        total: userStats[0].total[0]?.count || 0,
        active: userStats[0].active[0]?.count || 0,
        newUsers: userStats[0].newUsers[0]?.count || 0,
        totalBalance: userStats[0].totalBalance[0]?.total || 0
      },
      transactions: {
        total: transactionStats[0].totalTransactions[0]?.count || 0,
        revenue: transactionStats[0].revenue[0]?.total || 0,
        spending: transactionStats[0].spending[0]?.total || 0,
        byType: transactionStats[0].byType || []
      },
      numbers: {
        total: numberStats[0].total[0]?.count || 0,
        successful: numberStats[0].successful[0]?.count || 0,
        successRate: numberStats[0].total[0]?.count > 0 
          ? ((numberStats[0].successful[0]?.count || 0) / numberStats[0].total[0].count * 100).toFixed(2)
          : 0,
        byService: numberStats[0].byService || [],
        byStatus: numberStats[0].byStatus || []
      },
      services: serviceStats.map(service => ({
        id: service._id,
        name: service.name,
        code: service.code,
        price: service.currentPrice,
        purchases: service.analytics.totalPurchases,
        revenue: service.analytics.totalRevenue,
        successRate: service.analytics.successRate
      }))
    }
  });
});

/**
 * Get all users with pagination
 * GET /api/admin/users
 */
const getUsers = asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
    throw new UnauthorizedError('Admin access required');
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ValidationError(errors.array()[0].msg);
  }

  const { 
    page = 1, 
    limit = 20, 
    search, 
    status, 
    role,
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = req.query;

  // Build query
  const query = {};
  
  if (search) {
    query.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }
  
  if (status) {
    query.status = status;
  }
  
  if (role) {
    query.role = role;
  }

  // Execute query with pagination
  const options = {
    page: parseInt(page),
    limit: parseInt(limit),
    sort: { [sortBy]: sortOrder === 'desc' ? -1 : 1 }
  };

  const users = await User.find(query)
    .select('-password -security.passwordResetToken -security.emailVerificationToken')
    .sort(options.sort)
    .limit(options.limit)
    .skip((options.page - 1) * options.limit);

  const total = await User.countDocuments(query);

  res.json({
    success: true,
    data: {
      users: users.map(user => ({
        id: user._id,
        name: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        wallet: user.wallet,
        statistics: user.statistics,
        joinedAt: user.createdAt,
        lastLogin: user.security.lastLogin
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
 * Get user details
 * GET /api/admin/users/:id
 */
const getUserDetails = asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
    throw new UnauthorizedError('Admin access required');
  }

  const { id } = req.params;
  
  const user = await User.findById(id)
    .select('-password -security.passwordResetToken -security.emailVerificationToken');
  
  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Get user's recent transactions
  const recentTransactions = await Transaction.find({ user: id })
    .sort({ createdAt: -1 })
    .limit(10)
    .select('type amount status description createdAt reference');

  // Get user's recent numbers
  const recentNumbers = await Number.find({ user: id })
    .sort({ 'purchaseDetails.purchasedAt': -1 })
    .limit(10)
    .select('phoneNumber service status purchaseDetails smsCodes');

  res.json({
    success: true,
    data: {
      user: {
        id: user._id,
        name: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        wallet: user.wallet,
        profile: user.profile,
        security: {
          emailVerified: user.security.emailVerified,
          twoFactorEnabled: user.security.twoFactorEnabled,
          lastLogin: user.security.lastLogin,
          loginAttempts: user.security.loginAttempts
        },
        preferences: user.preferences,
        statistics: user.statistics,
        joinedAt: user.createdAt,
        updatedAt: user.updatedAt
      },
      recentTransactions: recentTransactions.map(tx => ({
        id: tx._id,
        type: tx.type,
        amount: tx.amount,
        status: tx.status,
        description: tx.description,
        date: tx.createdAt,
        reference: tx.reference
      })),
      recentNumbers: recentNumbers.map(num => ({
        id: num._id,
        phoneNumber: num.phoneNumber,
        service: num.service,
        status: num.status,
        purchasedAt: num.purchaseDetails.purchasedAt,
        smsCount: num.smsCodes.length
      }))
    }
  });
});

/**
 * Update user status
 * PATCH /api/admin/users/:id/status
 */
const updateUserStatus = asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
    throw new UnauthorizedError('Admin access required');
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ValidationError(errors.array()[0].msg);
  }

  const { id } = req.params;
  const { status, reason } = req.body;
  
  const user = await User.findById(id);
  
  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Prevent modifying super admin accounts
  if (user.role === 'super_admin' && req.user.role !== 'super_admin') {
    throw new UnauthorizedError('Cannot modify super admin accounts');
  }

  user.status = status;
  await user.save();

  // Log admin action
  console.log(`Admin ${req.user.email} changed user ${user.email} status to ${status}. Reason: ${reason || 'Not provided'}`);

  res.json({
    success: true,
    message: 'User status updated successfully',
    data: {
      user: {
        id: user._id,
        name: user.fullName,
        email: user.email,
        status: user.status
      }
    }
  });
});

/**
 * Get service management data
 * GET /api/admin/services
 */
const getServices = asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
    throw new UnauthorizedError('Admin access required');
  }

  const services = await Service.find()
    .sort({ name: 1 });

  res.json({
    success: true,
    data: {
      services: services.map(service => ({
        id: service._id,
        name: service.name,
        code: service.code,
        description: service.description,
        currentPrice: service.currentPrice,
        basePrice: service.basePrice,
        status: service.status,
        blissDigitals: service.blissDigitals,
        analytics: service.analytics,
        createdAt: service.createdAt,
        updatedAt: service.updatedAt
      }))
    }
  });
});

/**
 * Update service pricing
 * PATCH /api/admin/services/:id/pricing
 */
const updateServicePricing = asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
    throw new UnauthorizedError('Admin access required');
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ValidationError(errors.array()[0].msg);
  }

  const { id } = req.params;
  const { currentPrice, reason } = req.body;
  
  // Find service by ID or service code
  let service = await Service.findById(id);
  if (!service) {
    // Try to find by service code if ID doesn't work
    service = await Service.findOne({ code: id.toUpperCase() });
  }
  
  if (!service) {
    throw new NotFoundError('Service not found');
  }

  const oldPrice = service.currentPrice || service.blissDigitals.basePrice;
  
  // Update pricing for US country
  await service.updatePrice('US', currentPrice, currentPrice - service.blissDigitals.basePrice);

  // Log pricing change
  console.log(`Admin ${req.user.email} changed ${service.name} price from ₦${oldPrice} to ₦${currentPrice}. Reason: ${reason || 'Not provided'}`);

  res.json({
    success: true,
    message: 'Service pricing updated successfully',
    data: {
      service: {
        id: service._id,
        name: service.name,
        code: service.code,
        oldPrice,
        newPrice: service.currentPrice
      }
    }
  });
});

/**
 * Get recent activity logs
 * GET /api/admin/activity
 */
const getActivityLogs = asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
    throw new UnauthorizedError('Admin access required');
  }

  const { page = 1, limit = 50 } = req.query;

  // Get recent transactions
  const recentTransactions = await Transaction.find({ status: 'completed' })
    .populate('user', 'firstName lastName email')
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .skip((parseInt(page) - 1) * parseInt(limit));

  // Get recent number purchases
  const recentNumbers = await Number.find()
    .populate('user', 'firstName lastName email')
    .sort({ 'purchaseDetails.purchasedAt': -1 })
    .limit(20);

  // Combine and sort activities
  const activities = [
    ...recentTransactions.map(tx => ({
      type: 'transaction',
      id: tx._id,
      user: tx.user,
      action: tx.type,
      amount: tx.amount,
      description: tx.description,
      timestamp: tx.createdAt
    })),
    ...recentNumbers.map(num => ({
      type: 'number_purchase',
      id: num._id,
      user: num.user,
      action: 'purchase_number',
      service: num.service.name,
      phoneNumber: num.phoneNumber,
      timestamp: num.purchaseDetails.purchasedAt
    }))
  ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  res.json({
    success: true,
    data: {
      activities: activities.slice(0, parseInt(limit)),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        hasMore: activities.length > parseInt(limit)
      }
    }
  });
});

module.exports = {
  getDashboardStats,
  getUsers,
  getUserDetails,
  updateUserStatus,
  getServices,
  updateServicePricing,
  getActivityLogs
};
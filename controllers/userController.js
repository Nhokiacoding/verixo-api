const { validationResult } = require('express-validator');
const User = require('../models/User');
const Number = require('../models/Number');
const Transaction = require('../models/Transaction');
const { 
  asyncHandler, 
  ValidationError, 
  NotFoundError 
} = require('../middleware/errorHandler');

/**
 * Get user profile
 * GET /api/users/profile
 */
const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .select('-password -security.passwordResetToken -security.emailVerificationToken -security.twoFactorSecret');

  if (!user) {
    throw new NotFoundError('User not found');
  }

  res.json({
    success: true,
    data: {
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        wallet: user.wallet,
        walletBalance: user.wallet.balance, // Add explicit wallet balance
        profile: user.profile,
        preferences: user.preferences,
        statistics: user.statistics,
        security: {
          emailVerified: user.security.emailVerified,
          twoFactorEnabled: user.security.twoFactorEnabled,
          lastLogin: user.security.lastLogin
        },
        joinedAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    }
  });
});

/**
 * Update user profile
 * PUT /api/users/profile
 */
const updateUserProfile = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ValidationError(errors.array()[0].msg);
  }

  const userId = req.user._id;
  const {
    firstName,
    lastName,
    phone,
    profile,
    preferences
  } = req.body;

  const user = await User.findById(userId);
  
  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Update basic info
  if (firstName) user.firstName = firstName;
  if (lastName) user.lastName = lastName;
  if (phone) user.phone = phone;

  // Update profile
  if (profile) {
    user.profile = { ...user.profile, ...profile };
  }

  // Update preferences
  if (preferences) {
    user.preferences = { ...user.preferences, ...preferences };
  }

  await user.save();

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        profile: user.profile,
        preferences: user.preferences,
        updatedAt: user.updatedAt
      }
    }
  });
});

/**
 * Change user password
 * PUT /api/users/change-password
 */
const changePassword = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ValidationError(errors.array()[0].msg);
  }

  const { currentPassword, newPassword } = req.body;
  const userId = req.user._id;

  // Get user with password
  const user = await User.findById(userId).select('+password');
  
  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Verify current password
  const isCurrentPasswordValid = await user.comparePassword(currentPassword);
  
  if (!isCurrentPasswordValid) {
    throw new ValidationError('Current password is incorrect');
  }

  // Update password
  user.password = newPassword;
  await user.save();

  res.json({
    success: true,
    message: 'Password changed successfully'
  });
});

/**
 * Get user dashboard data
 * GET /api/users/dashboard
 */
const getDashboardData = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const user = req.user;

  // Ensure user can only access their own data
  const activeNumbers = await Number.find({ 
    user: userId, // Explicit user filter for security
    status: { $in: ['active', 'waiting'] }
  })
    .sort({ 'purchaseDetails.purchasedAt': -1 })
    .limit(5);

  // Get recent transactions for this user only
  const recentTransactions = await Transaction.find({ 
    user: userId, // Explicit user filter for security
    status: 'completed'
  })
    .sort({ createdAt: -1 })
    .limit(5)
    .select('type amount description createdAt reference');

  // Get user statistics for the last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const monthlyStats = await Transaction.aggregate([
    {
      $match: {
        user: userId, // Explicit user filter for security
        status: 'completed',
        createdAt: { $gte: thirtyDaysAgo }
      }
    },
    {
      $group: {
        _id: '$type',
        count: { $sum: 1 },
        totalAmount: { $sum: '$amount' }
      }
    }
  ]);

  // Get number success rate for this user only
  const numberStats = await Number.aggregate([
    {
      $match: { user: userId } // Explicit user filter for security
    },
    {
      $group: {
        _id: null,
        totalNumbers: { $sum: 1 },
        successfulVerifications: {
          $sum: {
            $cond: [{ $gt: [{ $size: '$smsCodes' }, 0] }, 1, 0]
          }
        },
        totalSpent: { $sum: '$service.price' }
      }
    }
  ]);

  res.json({
    success: true,
    data: {
      user: {
        id: user._id,
        name: user.fullName,
        email: user.email,
        wallet: user.wallet,
        statistics: user.statistics
      },
      activeNumbers: activeNumbers.map(number => ({
        id: number._id,
        phoneNumber: number.phoneNumber,
        service: number.service,
        status: number.status,
        smsCount: number.smsCodes.length,
        purchasedAt: number.purchaseDetails.purchasedAt,
        expiresAt: number.purchaseDetails.expiresAt,
        timeRemaining: number.timeRemaining
      })),
      recentTransactions: recentTransactions.map(tx => ({
        id: tx._id,
        type: tx.type,
        amount: tx.amount,
        description: tx.description,
        date: tx.createdAt,
        reference: tx.reference
      })),
      monthlyStats: {
        transactions: monthlyStats,
        numbers: numberStats[0] || {
          totalNumbers: 0,
          successfulVerifications: 0,
          failedVerifications: 0,
          totalSpent: 0,
          averageResponseTime: 0
        }
      }
    }
  });
});

/**
 * Get user notifications
 * GET /api/users/notifications
 */
const getNotifications = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { page = 1, limit = 20, unreadOnly = false } = req.query;

  // In a real implementation, you would have a Notification model
  // For now, we'll return mock notifications based on user activity
  const mockNotifications = [
    {
      id: '1',
      type: 'number_purchased',
      title: 'Number Purchased Successfully',
      message: 'Your WhatsApp number +1234567890 has been purchased successfully.',
      read: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
      data: {
        phoneNumber: '+1234567890',
        service: 'WhatsApp'
      }
    },
    {
      id: '2',
      type: 'sms_received',
      title: 'SMS Code Received',
      message: 'SMS verification code received for your WhatsApp number.',
      read: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
      data: {
        phoneNumber: '+1234567890',
        service: 'WhatsApp',
        code: '123456'
      }
    },
    {
      id: '3',
      type: 'wallet_funded',
      title: 'Wallet Funded',
      message: 'Your wallet has been funded with ₦1,000.',
      read: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
      data: {
        amount: 1000,
        currency: 'NGN'
      }
    }
  ];

  const filteredNotifications = unreadOnly === 'true' 
    ? mockNotifications.filter(n => !n.read)
    : mockNotifications;

  const startIndex = (parseInt(page) - 1) * parseInt(limit);
  const endIndex = startIndex + parseInt(limit);
  const paginatedNotifications = filteredNotifications.slice(startIndex, endIndex);

  res.json({
    success: true,
    data: {
      notifications: paginatedNotifications,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: filteredNotifications.length,
        pages: Math.ceil(filteredNotifications.length / parseInt(limit)),
        unreadCount: mockNotifications.filter(n => !n.read).length
      }
    }
  });
});

/**
 * Mark notification as read
 * PATCH /api/users/notifications/:id/read
 */
const markNotificationAsRead = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  // In a real implementation, you would update the notification in the database
  console.log(`Marking notification ${id} as read for user ${req.user._id}`);

  res.json({
    success: true,
    message: 'Notification marked as read'
  });
});

/**
 * Mark all notifications as read
 * PATCH /api/users/notifications/mark-all-read
 */
const markAllNotificationsAsRead = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  
  // In a real implementation, you would update all unread notifications
  console.log(`Marking all notifications as read for user ${userId}`);

  res.json({
    success: true,
    message: 'All notifications marked as read'
  });
});

/**
 * Delete user account
 * DELETE /api/users/account
 */
const deleteAccount = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ValidationError(errors.array()[0].msg);
  }

  const { password, reason } = req.body;
  const userId = req.user._id;

  // Get user with password
  const user = await User.findById(userId).select('+password');
  
  if (!user) {
    throw new NotFoundError('User not found');
  }

  // Verify password
  const isPasswordValid = await user.comparePassword(password);
  
  if (!isPasswordValid) {
    throw new ValidationError('Password is incorrect');
  }

  // Check if user has active numbers
  const activeNumbers = await Number.findActiveByUser(userId);
  
  if (activeNumbers.length > 0) {
    throw new ValidationError('Cannot delete account with active numbers. Please wait for them to expire or cancel them first.');
  }

  // Check if user has pending transactions
  const pendingTransactions = await Transaction.find({
    user: userId,
    status: 'pending'
  });

  if (pendingTransactions.length > 0) {
    throw new ValidationError('Cannot delete account with pending transactions. Please wait for them to complete.');
  }

  // Soft delete - mark as deleted instead of removing
  user.status = 'deleted';
  user.email = `deleted_${Date.now()}_${user.email}`;
  await user.save();

  // Log account deletion
  console.log(`User account deleted: ${user.email}, Reason: ${reason || 'Not provided'}`);

  res.json({
    success: true,
    message: 'Account deleted successfully'
  });
});

module.exports = {
  getUserProfile,
  updateUserProfile,
  changePassword,
  getDashboardData,
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteAccount
};
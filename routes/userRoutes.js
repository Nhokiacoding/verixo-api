const express = require('express');
const { body, param, query } = require('express-validator');
const {
  getUserProfile,
  updateUserProfile,
  changePassword,
  getDashboardData,
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteAccount
} = require('../controllers/userController');

const router = express.Router();

// Validation middleware
const updateProfileValidation = [
  body('firstName')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2-50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('First name can only contain letters and spaces'),
  body('lastName')
    .optional()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2-50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Last name can only contain letters and spaces'),
  body('phone')
    .optional()
    .matches(/^[\+]?[1-9][\d]{0,15}$/)
    .withMessage('Please enter a valid phone number'),
  body('profile.dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('Invalid date of birth'),
  body('profile.country')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('Country must be between 2-100 characters'),
  body('preferences.currency')
    .optional()
    .isIn(['NGN', 'USD'])
    .withMessage('Invalid currency'),
  body('preferences.theme')
    .optional()
    .isIn(['light', 'dark', 'auto'])
    .withMessage('Invalid theme'),
  body('preferences.notifications.email')
    .optional()
    .isBoolean()
    .withMessage('Email notification preference must be boolean'),
  body('preferences.notifications.sms')
    .optional()
    .isBoolean()
    .withMessage('SMS notification preference must be boolean'),
  body('preferences.notifications.push')
    .optional()
    .isBoolean()
    .withMessage('Push notification preference must be boolean')
];

const changePasswordValidation = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 8, max: 128 })
    .withMessage('New password must be between 8-128 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('New password must contain at least one uppercase letter, one lowercase letter, one number, and one special character')
];

const notificationsValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1-50'),
  query('unreadOnly')
    .optional()
    .isBoolean()
    .withMessage('UnreadOnly must be boolean')
];

const notificationIdValidation = [
  param('id')
    .notEmpty()
    .withMessage('Notification ID is required')
];

const deleteAccountValidation = [
  body('password')
    .notEmpty()
    .withMessage('Password is required for account deletion'),
  body('reason')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Reason cannot exceed 500 characters')
];

// Routes
router.get('/profile', getUserProfile);
router.put('/profile', updateProfileValidation, updateUserProfile);
router.put('/change-password', changePasswordValidation, changePassword);
router.get('/dashboard', getDashboardData);
router.get('/notifications', notificationsValidation, getNotifications);
router.patch('/notifications/:id/read', notificationIdValidation, markNotificationAsRead);
router.patch('/notifications/mark-all-read', markAllNotificationsAsRead);
router.delete('/account', deleteAccountValidation, deleteAccount);

module.exports = router;
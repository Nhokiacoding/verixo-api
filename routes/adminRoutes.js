const express = require('express');
const { body, param, query } = require('express-validator');
const {
  getDashboardStats,
  getUsers,
  getUserDetails,
  updateUserStatus,
  getServices,
  updateServicePricing,
  getActivityLogs
} = require('../controllers/adminController');

const router = express.Router();

// Validation middleware
const getUsersValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1-100'),
  query('search')
    .optional()
    .isString()
    .isLength({ min: 2, max: 100 })
    .withMessage('Search must be between 2-100 characters'),
  query('status')
    .optional()
    .isIn(['active', 'suspended', 'pending', 'deleted'])
    .withMessage('Invalid status'),
  query('role')
    .optional()
    .isIn(['user', 'admin', 'super_admin'])
    .withMessage('Invalid role'),
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'firstName', 'lastName', 'email', 'wallet.balance'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Invalid sort order')
];

const userIdValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid user ID')
];

const updateUserStatusValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid user ID'),
  body('status')
    .isIn(['active', 'suspended', 'pending', 'deleted'])
    .withMessage('Invalid status'),
  body('reason')
    .optional()
    .isString()
    .isLength({ max: 500 })
    .withMessage('Reason cannot exceed 500 characters')
];

const serviceIdValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid service ID')
];

const updateServicePricingValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid service ID'),
  body('currentPrice')
    .isFloat({ min: 1, max: 10000 })
    .withMessage('Price must be between ₦1 and ₦10,000'),
  body('reason')
    .optional()
    .isString()
    .isLength({ max: 500 })
    .withMessage('Reason cannot exceed 500 characters')
];

const dashboardStatsValidation = [
  query('period')
    .optional()
    .isIn(['7d', '30d', '90d'])
    .withMessage('Invalid period')
];

const activityLogsValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1-100')
];

// Routes
router.get('/dashboard', dashboardStatsValidation, getDashboardStats);
router.get('/users', getUsersValidation, getUsers);
router.get('/users/:id', userIdValidation, getUserDetails);
router.patch('/users/:id/status', updateUserStatusValidation, updateUserStatus);
router.get('/services', getServices);
router.patch('/services/:id/pricing', updateServicePricingValidation, updateServicePricing);
router.get('/activity', activityLogsValidation, getActivityLogs);

module.exports = router;
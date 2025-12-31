const express = require('express');
const { body, query } = require('express-validator');
const {
  getWalletBalance,
  getTransactionHistory,
  getWalletStats,
  fundWallet,
  confirmPayment,
  adminCreditWallet
} = require('../controllers/walletController');

const router = express.Router();

// Validation middleware
const fundWalletValidation = [
  body('amount')
    .isFloat({ min: 100, max: 1000000 })
    .withMessage('Amount must be between ₦100 and ₦1,000,000'),
  body('paymentMethod')
    .isIn(['paystack', 'flutterwave', 'bank_transfer'])
    .withMessage('Invalid payment method'),
  body('currency')
    .optional()
    .isIn(['NGN', 'USD'])
    .withMessage('Invalid currency')
];

const transactionHistoryValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1-100'),
  query('type')
    .optional()
    .isIn(['fund_wallet', 'purchase_number', 'refund', 'admin_credit', 'admin_debit', 'bonus'])
    .withMessage('Invalid transaction type'),
  query('status')
    .optional()
    .isIn(['pending', 'completed', 'failed', 'cancelled'])
    .withMessage('Invalid status'),
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid start date'),
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid end date')
];

const statsValidation = [
  query('period')
    .optional()
    .isIn(['7d', '30d', '90d', '1y'])
    .withMessage('Invalid period')
];

const confirmPaymentValidation = [
  body('reference')
    .notEmpty()
    .withMessage('Transaction reference is required'),
  body('status')
    .isIn(['success', 'failed', 'cancelled'])
    .withMessage('Invalid payment status'),
  body('paymentReference')
    .optional()
    .isString()
    .withMessage('Payment reference must be a string')
];

const adminCreditValidation = [
  body('userId')
    .isMongoId()
    .withMessage('Invalid user ID'),
  body('amount')
    .isFloat({ min: 1, max: 1000000 })
    .withMessage('Amount must be between ₦1 and ₦1,000,000'),
  body('note')
    .optional()
    .isString()
    .isLength({ max: 500 })
    .withMessage('Note cannot exceed 500 characters')
];

// Routes
router.get('/balance', getWalletBalance);
router.get('/transactions', transactionHistoryValidation, getTransactionHistory);
router.get('/stats', statsValidation, getWalletStats);
router.post('/fund', fundWalletValidation, fundWallet);
router.post('/confirm-payment', confirmPaymentValidation, confirmPayment);
router.post('/admin-credit', adminCreditValidation, adminCreditWallet);

module.exports = router;
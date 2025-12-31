const express = require('express');
const { body, param } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');
const {
  initializePaystackPayment,
  verifyPaystackPayment,
  initializeFlutterwavePayment,
  verifyFlutterwavePayment,
  verifyPayment,
  getPaymentMethods,
  calculatePaymentFees,
  handlePaymentWebhook
} = require('../controllers/paymentController');

const router = express.Router();

// Validation middleware
const initializePaymentValidation = [
  body('amount')
    .isFloat({ min: 100, max: 1000000 })
    .withMessage('Amount must be between ₦100 and ₦1,000,000'),
  body('currency')
    .optional()
    .isIn(['NGN', 'USD'])
    .withMessage('Invalid currency')
];

const referenceValidation = [
  param('reference')
    .notEmpty()
    .withMessage('Transaction reference is required')
    .isLength({ min: 10, max: 50 })
    .withMessage('Invalid reference format')
];

const providerValidation = [
  param('provider')
    .isIn(['paystack', 'flutterwave'])
    .withMessage('Invalid payment provider')
];

// Routes
router.get('/methods', getPaymentMethods);
router.post('/calculate-fees', calculatePaymentFees);

// Unified verification endpoint
router.post('/verify', authenticateToken, verifyPayment);

// Paystack routes
router.post('/paystack/initialize', authenticateToken, initializePaymentValidation, initializePaystackPayment);
router.get('/paystack/verify/:reference', authenticateToken, referenceValidation, verifyPaystackPayment);

// Flutterwave routes
router.post('/flutterwave/initialize', authenticateToken, initializePaymentValidation, initializeFlutterwavePayment);
router.get('/flutterwave/verify/:reference', authenticateToken, referenceValidation, verifyFlutterwavePayment);

// Webhook routes (no authentication required)
router.post('/webhook/:provider', providerValidation, handlePaymentWebhook);

module.exports = router;
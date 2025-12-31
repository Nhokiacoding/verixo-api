const express = require('express');
const { body, param, query } = require('express-validator');
const {
  purchaseNumber,
  getActiveNumbers,
  getSMSCodes,
  cancelNumber,
  getNumberDetails,
  getNumberHistory,
  getNumberStats,
  getRecentPurchases
} = require('../controllers/numberController');

const router = express.Router();

// Validation middleware
const purchaseValidation = [
  body('serviceCode')
    .notEmpty()
    .withMessage('Service code is required')
    .isLength({ min: 2, max: 10 })
    .withMessage('Service code must be between 2-10 characters'),
  body('areas')
    .optional()
    .isString()
    .withMessage('Areas must be a string')
];

const idValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid number ID')
];

const historyValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1-100'),
  query('status')
    .optional()
    .isIn(['active', 'completed', 'expired', 'cancelled', 'failed'])
    .withMessage('Invalid status'),
  query('service')
    .optional()
    .isString()
    .withMessage('Service must be a string')
];

// Routes
router.post('/purchase', purchaseValidation, purchaseNumber);
router.get('/active', getActiveNumbers);
router.get('/recent', getRecentPurchases);
router.get('/history', historyValidation, getNumberHistory);
router.get('/stats', getNumberStats);
router.get('/:id', idValidation, getNumberDetails);
router.get('/:id/codes', idValidation, getSMSCodes);
router.delete('/:id/cancel', idValidation, cancelNumber);

module.exports = router;
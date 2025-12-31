const express = require('express');
const { body } = require('express-validator');
const { 
  submitSupportTicket,
  getSupportTickets,
  getSupportTicket,
  updateSupportTicket
} = require('../controllers/supportController');

const router = express.Router();

// Validation middleware
const contactValidation = [
  body('subject')
    .notEmpty()
    .withMessage('Subject is required')
    .isLength({ min: 5, max: 200 })
    .withMessage('Subject must be between 5-200 characters'),
  body('message')
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Message must be between 10-2000 characters'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Invalid priority level')
];

// Routes
router.post('/contact', contactValidation, submitSupportTicket);
router.get('/tickets', getSupportTickets);
router.get('/tickets/:id', getSupportTicket);
router.patch('/tickets/:id', updateSupportTicket);

module.exports = router;
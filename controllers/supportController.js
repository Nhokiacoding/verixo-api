const { validationResult } = require('express-validator');
const { 
  asyncHandler, 
  ValidationError, 
  NotFoundError 
} = require('../middleware/errorHandler');

// Simple in-memory storage for support tickets (in production, use a database)
let supportTickets = [];
let ticketIdCounter = 1;

/**
 * Submit a support ticket
 * POST /api/support/contact
 */
const submitSupportTicket = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ValidationError(errors.array()[0].msg);
  }

  const { subject, message, priority = 'medium' } = req.body;
  const userId = req.user._id;

  const ticket = {
    id: ticketIdCounter++,
    userId: userId,
    userEmail: req.user.email,
    userName: `${req.user.firstName} ${req.user.lastName}`,
    subject,
    message,
    priority,
    status: 'open',
    createdAt: new Date(),
    updatedAt: new Date(),
    responses: []
  };

  supportTickets.push(ticket);

  // In a real implementation, you would:
  // 1. Save to database
  // 2. Send notification email to support team
  // 3. Send confirmation email to user

  res.status(201).json({
    success: true,
    message: 'Support ticket submitted successfully',
    data: {
      ticket: {
        id: ticket.id,
        subject: ticket.subject,
        status: ticket.status,
        priority: ticket.priority,
        createdAt: ticket.createdAt
      }
    }
  });
});

/**
 * Get user's support tickets
 * GET /api/support/tickets
 */
const getSupportTickets = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  
  const userTickets = supportTickets
    .filter(ticket => ticket.userId.toString() === userId.toString())
    .map(ticket => ({
      id: ticket.id,
      subject: ticket.subject,
      status: ticket.status,
      priority: ticket.priority,
      createdAt: ticket.createdAt,
      updatedAt: ticket.updatedAt,
      responseCount: ticket.responses.length
    }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json({
    success: true,
    data: {
      tickets: userTickets
    }
  });
});

/**
 * Get specific support ticket
 * GET /api/support/tickets/:id
 */
const getSupportTicket = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;

  const ticket = supportTickets.find(
    t => t.id === parseInt(id) && t.userId.toString() === userId.toString()
  );

  if (!ticket) {
    throw new NotFoundError('Support ticket not found');
  }

  res.json({
    success: true,
    data: {
      ticket: {
        id: ticket.id,
        subject: ticket.subject,
        message: ticket.message,
        status: ticket.status,
        priority: ticket.priority,
        createdAt: ticket.createdAt,
        updatedAt: ticket.updatedAt,
        responses: ticket.responses
      }
    }
  });
});

/**
 * Update support ticket (add response)
 * PATCH /api/support/tickets/:id
 */
const updateSupportTicket = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { message } = req.body;
  const userId = req.user._id;

  if (!message) {
    throw new ValidationError('Message is required');
  }

  const ticket = supportTickets.find(
    t => t.id === parseInt(id) && t.userId.toString() === userId.toString()
  );

  if (!ticket) {
    throw new NotFoundError('Support ticket not found');
  }

  const response = {
    id: ticket.responses.length + 1,
    message,
    author: 'user',
    authorName: ticket.userName,
    createdAt: new Date()
  };

  ticket.responses.push(response);
  ticket.updatedAt = new Date();
  ticket.status = 'awaiting_response';

  res.json({
    success: true,
    message: 'Response added successfully',
    data: {
      ticket: {
        id: ticket.id,
        status: ticket.status,
        updatedAt: ticket.updatedAt,
        responseCount: ticket.responses.length
      }
    }
  });
});

module.exports = {
  submitSupportTicket,
  getSupportTickets,
  getSupportTicket,
  updateSupportTicket
};
const { validationResult } = require('express-validator');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const paymentService = require('../services/paymentService');
const { 
  asyncHandler, 
  ValidationError, 
  NotFoundError 
} = require('../middleware/errorHandler');

/**
 * Initialize Paystack payment
 * POST /api/payments/paystack/initialize
 */
const initializePaystackPayment = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ValidationError(errors.array()[0].msg);
  }

  const { amount, currency = 'NGN' } = req.body;
  const userId = req.user._id;
  const user = req.user;

  // Validate provider configuration
  if (!paymentService.validateProviderConfig('paystack')) {
    throw new ValidationError('Paystack is not properly configured');
  }

  // Calculate fees
  const feeCalculation = paymentService.calculateTotalAmount(amount, 'paystack');

  // Create pending transaction
  const transaction = new Transaction({
    user: userId,
    type: 'fund_wallet',
    amount: amount,
    currency: currency,
    status: 'pending',
    description: `Wallet funding via Paystack`,
    balanceAfter: user.wallet.balance,
    metadata: {
      paymentMethod: 'paystack',
      fees: feeCalculation,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    }
  });

  await transaction.save();

  try {
    // Initialize payment with Paystack
    const paymentData = await paymentService.initializePaystackPayment({
      email: user.email,
      amount: amount,
      currency: currency,
      reference: transaction.reference,
      userId: userId.toString(),
      transactionId: transaction._id.toString(),
      callbackUrl: `${process.env.FRONTEND_URL}/payment/callback?provider=paystack&reference=${transaction.reference}`,
      metadata: {
        user_name: `${user.firstName} ${user.lastName}`,
        transaction_type: 'wallet_funding'
      }
    });

    res.status(201).json({
      success: true,
      message: 'Payment initialized successfully',
      data: {
        transaction: {
          id: transaction._id,
          reference: transaction.reference,
          amount: transaction.amount,
          currency: transaction.currency,
          status: transaction.status,
          fees: feeCalculation
        },
        paystack: paymentData.data
      }
    });
  } catch (error) {
    // Mark transaction as failed
    await transaction.fail(error.message);
    throw new ValidationError(error.message);
  }
});

/**
 * Verify Paystack payment
 * GET /api/payments/paystack/verify/:reference
 */
const verifyPaystackPayment = asyncHandler(async (req, res) => {
  const { reference } = req.params;

  const transaction = await Transaction.findByReference(reference);
  
  if (!transaction) {
    throw new NotFoundError('Transaction not found');
  }

  if (transaction.status !== 'pending') {
    return res.json({
      success: true,
      message: 'Transaction already processed',
      data: {
        transaction: {
          id: transaction._id,
          reference: transaction.reference,
          status: transaction.status,
          amount: transaction.amount
        }
      }
    });
  }

  try {
    // Verify payment with Paystack
    const verificationResult = await paymentService.verifyPaystackPayment(reference);

    if (verificationResult.success && verificationResult.data.status === 'success') {
      // Update user wallet
      const user = await User.findById(transaction.user);
      user.wallet.balance += transaction.amount;
      user.wallet.totalFunded += transaction.amount;
      await user.save();

      // Complete transaction
      await transaction.complete(user.wallet.balance, {
        paymentReference: verificationResult.data.id.toString(),
        paymentGatewayResponse: verificationResult.data
      });

      res.json({
        success: true,
        message: 'Payment verified successfully',
        data: {
          transaction: {
            id: transaction._id,
            reference: transaction.reference,
            status: 'completed',
            amount: transaction.amount,
            balanceAfter: user.wallet.balance
          },
          paystack: verificationResult.data
        }
      });
    } else {
      // Fail transaction
      await transaction.fail('Payment verification failed', {
        paymentGatewayResponse: verificationResult.data
      });

      res.json({
        success: false,
        message: 'Payment verification failed',
        data: {
          transaction: {
            id: transaction._id,
            reference: transaction.reference,
            status: 'failed'
          }
        }
      });
    }
  } catch (error) {
    // Fail transaction
    await transaction.fail(error.message);
    throw new ValidationError(error.message);
  }
});

/**
 * Initialize Flutterwave payment
 * POST /api/payments/flutterwave/initialize
 */
const initializeFlutterwavePayment = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ValidationError(errors.array()[0].msg);
  }

  const { amount, currency = 'NGN' } = req.body;
  const userId = req.user._id;
  const user = req.user;

  // Validate provider configuration
  if (!paymentService.validateProviderConfig('flutterwave')) {
    throw new ValidationError('Flutterwave is not properly configured');
  }

  // Calculate fees
  const feeCalculation = paymentService.calculateTotalAmount(amount, 'flutterwave');

  // Create pending transaction
  const transaction = new Transaction({
    user: userId,
    type: 'fund_wallet',
    amount: amount,
    currency: currency,
    status: 'pending',
    description: `Wallet funding via Flutterwave`,
    balanceAfter: user.wallet.balance,
    metadata: {
      paymentMethod: 'flutterwave',
      fees: feeCalculation,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    }
  });

  await transaction.save();

  try {
    // Initialize payment with Flutterwave
    const paymentData = await paymentService.initializeFlutterwavePayment({
      email: user.email,
      amount: amount,
      currency: currency,
      reference: transaction.reference,
      userId: userId.toString(),
      transactionId: transaction._id.toString(),
      customerName: `${user.firstName} ${user.lastName}`,
      phone: user.phone || '',
      callbackUrl: `${process.env.FRONTEND_URL}/payment/callback?provider=flutterwave&reference=${transaction.reference}`,
      metadata: {
        user_name: `${user.firstName} ${user.lastName}`,
        transaction_type: 'wallet_funding'
      }
    });

    res.status(201).json({
      success: true,
      message: 'Payment initialized successfully',
      data: {
        transaction: {
          id: transaction._id,
          reference: transaction.reference,
          amount: transaction.amount,
          currency: transaction.currency,
          status: transaction.status,
          fees: feeCalculation
        },
        flutterwave: paymentData.data
      }
    });
  } catch (error) {
    // Mark transaction as failed
    await transaction.fail(error.message);
    throw new ValidationError(error.message);
  }
});

/**
 * Verify Flutterwave payment
 * GET /api/payments/flutterwave/verify/:reference
 */
const verifyFlutterwavePayment = asyncHandler(async (req, res) => {
  const { reference } = req.params;

  const transaction = await Transaction.findByReference(reference);
  
  if (!transaction) {
    throw new NotFoundError('Transaction not found');
  }

  if (transaction.status !== 'pending') {
    return res.json({
      success: true,
      message: 'Transaction already processed',
      data: {
        transaction: {
          id: transaction._id,
          reference: transaction.reference,
          status: transaction.status,
          amount: transaction.amount
        }
      }
    });
  }

  try {
    // For Flutterwave, we need the transaction ID from the callback
    const transactionId = req.query.transaction_id;
    
    if (!transactionId) {
      throw new ValidationError('Transaction ID is required for Flutterwave verification');
    }

    // Verify payment with Flutterwave
    const verificationResult = await paymentService.verifyFlutterwavePayment(transactionId);

    if (verificationResult.success && verificationResult.data.status === 'successful') {
      // Verify the transaction reference matches
      if (verificationResult.data.tx_ref !== reference) {
        throw new ValidationError('Transaction reference mismatch');
      }

      // Update user wallet
      const user = await User.findById(transaction.user);
      user.wallet.balance += transaction.amount;
      user.wallet.totalFunded += transaction.amount;
      await user.save();

      // Complete transaction
      await transaction.complete(user.wallet.balance, {
        paymentReference: verificationResult.data.flw_ref,
        paymentGatewayResponse: verificationResult.data
      });

      res.json({
        success: true,
        message: 'Payment verified successfully',
        data: {
          transaction: {
            id: transaction._id,
            reference: transaction.reference,
            status: 'completed',
            amount: transaction.amount,
            balanceAfter: user.wallet.balance
          },
          flutterwave: verificationResult.data
        }
      });
    } else {
      // Fail transaction
      await transaction.fail('Payment verification failed', {
        paymentGatewayResponse: verificationResult.data
      });

      res.json({
        success: false,
        message: 'Payment verification failed',
        data: {
          transaction: {
            id: transaction._id,
            reference: transaction.reference,
            status: 'failed'
          }
        }
      });
    }
  } catch (error) {
    // Fail transaction
    await transaction.fail(error.message);
    throw new ValidationError(error.message);
  }
});

/**
 * Get payment methods
 * GET /api/payments/methods
 */
const getPaymentMethods = asyncHandler(async (req, res) => {
  const paymentMethods = paymentService.getAvailablePaymentMethods();

  res.json({
    success: true,
    data: {
      paymentMethods,
      providerStatus: paymentService.getProviderStatus()
    }
  });
});

/**
 * Calculate payment fees
 * POST /api/payments/calculate-fees
 */
const calculatePaymentFees = asyncHandler(async (req, res) => {
  const { amount, provider = 'paystack' } = req.body;

  if (!amount || amount < 100) {
    throw new ValidationError('Amount must be at least ₦100');
  }

  const calculation = paymentService.calculateTotalAmount(amount, provider);

  res.json({
    success: true,
    data: {
      provider,
      calculation,
      breakdown: {
        amount: calculation.amount,
        fee: calculation.fee,
        total: calculation.total,
        feePercentage: ((calculation.fee / calculation.amount) * 100).toFixed(2) + '%'
      }
    }
  });
});

/**
 * Unified payment verification endpoint
 * POST /api/payments/verify
 */
const verifyPayment = asyncHandler(async (req, res) => {
  const { reference } = req.body;

  if (!reference) {
    throw new ValidationError('Transaction reference is required');
  }

  const transaction = await Transaction.findByReference(reference);
  
  if (!transaction) {
    throw new NotFoundError('Transaction not found');
  }

  if (transaction.status !== 'pending') {
    return res.json({
      success: true,
      message: 'Transaction already processed',
      data: {
        transaction: {
          id: transaction._id,
          reference: transaction.reference,
          status: transaction.status,
          amount: transaction.amount
        }
      }
    });
  }

  try {
    const paymentMethod = transaction.metadata?.paymentMethod;
    let verificationResult;

    // Verify based on payment method
    if (paymentMethod === 'paystack') {
      verificationResult = await paymentService.verifyPaystackPayment(reference);
      
      if (verificationResult.success && verificationResult.data.status === 'success') {
        // Update user wallet
        const user = await User.findById(transaction.user);
        user.wallet.balance += transaction.amount;
        user.wallet.totalFunded += transaction.amount;
        await user.save();

        // Complete transaction
        await transaction.complete(user.wallet.balance, {
          paymentReference: verificationResult.data.id.toString(),
          paymentGatewayResponse: verificationResult.data
        });

        return res.json({
          success: true,
          message: 'Payment verified successfully',
          data: {
            transaction: {
              id: transaction._id,
              reference: transaction.reference,
              status: 'completed',
              amount: transaction.amount,
              balanceAfter: user.wallet.balance
            }
          }
        });
      }
    } else if (paymentMethod === 'flutterwave') {
      // For Flutterwave, we need the transaction ID from the frontend
      const transactionId = req.body.transaction_id;
      
      if (!transactionId) {
        throw new ValidationError('Transaction ID is required for Flutterwave verification');
      }

      verificationResult = await paymentService.verifyFlutterwavePayment(transactionId);
      
      if (verificationResult.success && verificationResult.data.status === 'successful') {
        // Verify the transaction reference matches
        if (verificationResult.data.tx_ref !== reference) {
          throw new ValidationError('Transaction reference mismatch');
        }

        // Update user wallet
        const user = await User.findById(transaction.user);
        user.wallet.balance += transaction.amount;
        user.wallet.totalFunded += transaction.amount;
        await user.save();

        // Complete transaction
        await transaction.complete(user.wallet.balance, {
          paymentReference: verificationResult.data.flw_ref,
          paymentGatewayResponse: verificationResult.data
        });

        return res.json({
          success: true,
          message: 'Payment verified successfully',
          data: {
            transaction: {
              id: transaction._id,
              reference: transaction.reference,
              status: 'completed',
              amount: transaction.amount,
              balanceAfter: user.wallet.balance
            }
          }
        });
      }
    } else {
      throw new ValidationError('Unknown payment method');
    }

    // If we reach here, verification failed
    await transaction.fail('Payment verification failed', {
      paymentGatewayResponse: verificationResult?.data
    });

    res.json({
      success: false,
      message: 'Payment verification failed',
      data: {
        transaction: {
          id: transaction._id,
          reference: transaction.reference,
          status: 'failed'
        }
      }
    });

  } catch (error) {
    // Fail transaction
    await transaction.fail(error.message);
    throw new ValidationError(error.message);
  }
});

/**
 * Webhook handler for payment notifications
 * POST /api/payments/webhook/:provider
 */
const handlePaymentWebhook = asyncHandler(async (req, res) => {
  const { provider } = req.params;
  const payload = req.body;
  const signature = req.headers['x-paystack-signature'] || req.headers['verif-hash'];

  console.log(`Received ${provider} webhook:`, payload);

  try {
    let isValidSignature = false;

    // Verify webhook signature
    switch (provider) {
      case 'paystack':
        isValidSignature = paymentService.verifyPaystackWebhook(payload, signature);
        break;
      case 'flutterwave':
        isValidSignature = paymentService.verifyFlutterwaveWebhook(payload, signature);
        break;
      default:
        throw new ValidationError(`Unknown payment provider: ${provider}`);
    }

    if (!isValidSignature) {
      console.warn(`Invalid webhook signature for ${provider}`);
      return res.status(400).json({
        success: false,
        message: 'Invalid signature'
      });
    }

    // Process webhook based on provider
    switch (provider) {
      case 'paystack':
        if (payload.event === 'charge.success') {
          const reference = payload.data.reference;
          console.log(`Paystack payment successful: ${reference}`);
          
          // Find and update transaction
          const transaction = await Transaction.findByReference(reference);
          if (transaction && transaction.status === 'pending') {
            const user = await User.findById(transaction.user);
            user.wallet.balance += transaction.amount;
            user.wallet.totalFunded += transaction.amount;
            await user.save();

            await transaction.complete(user.wallet.balance, {
              paymentReference: payload.data.id.toString(),
              paymentGatewayResponse: payload.data,
              webhookProcessed: true
            });
          }
        }
        break;

      case 'flutterwave':
        if (payload.event === 'charge.completed' && payload.data.status === 'successful') {
          const reference = payload.data.tx_ref;
          console.log(`Flutterwave payment successful: ${reference}`);
          
          // Find and update transaction
          const transaction = await Transaction.findByReference(reference);
          if (transaction && transaction.status === 'pending') {
            const user = await User.findById(transaction.user);
            user.wallet.balance += transaction.amount;
            user.wallet.totalFunded += transaction.amount;
            await user.save();

            await transaction.complete(user.wallet.balance, {
              paymentReference: payload.data.flw_ref,
              paymentGatewayResponse: payload.data,
              webhookProcessed: true
            });
          }
        }
        break;
    }

    res.json({
      success: true,
      message: 'Webhook processed successfully'
    });
  } catch (error) {
    console.error(`Webhook processing error for ${provider}:`, error);
    res.status(500).json({
      success: false,
      message: 'Webhook processing failed'
    });
  }
});

module.exports = {
  initializePaystackPayment,
  verifyPaystackPayment,
  initializeFlutterwavePayment,
  verifyFlutterwavePayment,
  verifyPayment,
  getPaymentMethods,
  calculatePaymentFees,
  handlePaymentWebhook
};
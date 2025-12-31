const axios = require('axios');
const crypto = require('crypto');

/**
 * Payment Service for handling Paystack and Flutterwave integrations
 */
class PaymentService {
  constructor() {
    // Paystack configuration
    this.paystack = {
      secretKey: process.env.PAYSTACK_SECRET_KEY,
      publicKey: process.env.PAYSTACK_PUBLIC_KEY,
      baseURL: 'https://api.paystack.co'
    };

    // Flutterwave configuration
    this.flutterwave = {
      secretKey: process.env.FLUTTERWAVE_SECRET_KEY,
      publicKey: process.env.FLUTTERWAVE_PUBLIC_KEY,
      encryptionKey: process.env.FLUTTERWAVE_ENCRYPTION_KEY,
      baseURL: 'https://api.flutterwave.com/v3'
    };
  }

  /**
   * Initialize Paystack payment
   */
  async initializePaystackPayment(data) {
    try {
      const payload = {
        email: data.email,
        amount: data.amount * 100, // Convert to kobo
        currency: data.currency || 'NGN',
        reference: data.reference,
        callback_url: data.callbackUrl,
        metadata: {
          user_id: data.userId,
          transaction_id: data.transactionId,
          ...data.metadata
        }
      };

      const response = await axios.post(
        `${this.paystack.baseURL}/transaction/initialize`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${this.paystack.secretKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.status) {
        return {
          success: true,
          data: response.data.data
        };
      } else {
        throw new Error(response.data.message || 'Payment initialization failed');
      }
    } catch (error) {
      console.error('Paystack initialization error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Payment initialization failed');
    }
  }

  /**
   * Verify Paystack payment
   */
  async verifyPaystackPayment(reference) {
    try {
      const response = await axios.get(
        `${this.paystack.baseURL}/transaction/verify/${reference}`,
        {
          headers: {
            Authorization: `Bearer ${this.paystack.secretKey}`
          }
        }
      );

      if (response.data.status) {
        return {
          success: true,
          data: response.data.data
        };
      } else {
        throw new Error(response.data.message || 'Payment verification failed');
      }
    } catch (error) {
      console.error('Paystack verification error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Payment verification failed');
    }
  }

  /**
   * Initialize Flutterwave payment
   */
  async initializeFlutterwavePayment(data) {
    try {
      const payload = {
        tx_ref: data.reference,
        amount: data.amount,
        currency: data.currency || 'NGN',
        redirect_url: data.callbackUrl,
        customer: {
          email: data.email,
          name: data.customerName,
          phonenumber: data.phone
        },
        customizations: {
          title: 'VirtNum Wallet Funding',
          description: 'Fund your VirtNum wallet',
          logo: 'https://your-domain.com/logo.png'
        },
        meta: {
          user_id: data.userId,
          transaction_id: data.transactionId,
          ...data.metadata
        }
      };

      const response = await axios.post(
        `${this.flutterwave.baseURL}/payments`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${this.flutterwave.secretKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.status === 'success') {
        return {
          success: true,
          data: response.data.data
        };
      } else {
        throw new Error(response.data.message || 'Payment initialization failed');
      }
    } catch (error) {
      console.error('Flutterwave initialization error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Payment initialization failed');
    }
  }

  /**
   * Verify Flutterwave payment
   */
  async verifyFlutterwavePayment(transactionId) {
    try {
      const response = await axios.get(
        `${this.flutterwave.baseURL}/transactions/${transactionId}/verify`,
        {
          headers: {
            Authorization: `Bearer ${this.flutterwave.secretKey}`
          }
        }
      );

      if (response.data.status === 'success') {
        return {
          success: true,
          data: response.data.data
        };
      } else {
        throw new Error(response.data.message || 'Payment verification failed');
      }
    } catch (error) {
      console.error('Flutterwave verification error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Payment verification failed');
    }
  }

  /**
   * Verify Paystack webhook signature
   */
  verifyPaystackWebhook(payload, signature) {
    const hash = crypto
      .createHmac('sha512', this.paystack.secretKey)
      .update(JSON.stringify(payload))
      .digest('hex');
    
    return hash === signature;
  }

  /**
   * Verify Flutterwave webhook signature
   */
  verifyFlutterwaveWebhook(payload, signature) {
    const hash = crypto
      .createHmac('sha256', this.flutterwave.secretKey)
      .update(JSON.stringify(payload))
      .digest('hex');
    
    return hash === signature;
  }

  /**
   * Get payment fees for different providers
   */
  getPaymentFees(amount, provider = 'paystack') {
    // Fixed fee of ₦200 for all providers as per user requirement
    return 200;
  }

  /**
   * Get available payment methods with current status
   */
  getAvailablePaymentMethods() {
    const methods = [];

    // Paystack
    if (this.paystack.secretKey && !this.paystack.secretKey.includes('your_')) {
      methods.push({
        id: 'paystack',
        name: 'Paystack',
        description: 'Pay with your debit/credit card via Paystack',
        logo: '/images/paystack-logo.png',
        fees: {
          percentage: 0,
          cap: 0,
          flat: 200,
          description: '₦200 flat fee'
        },
        supported_currencies: ['NGN'],
        min_amount: 100,
        max_amount: 1000000,
        available: true,
        mode: this.paystack.secretKey.includes('sk_live_') ? 'live' : 'test'
      });
    }

    // Flutterwave
    if (this.flutterwave.secretKey && !this.flutterwave.secretKey.includes('your_')) {
      methods.push({
        id: 'flutterwave',
        name: 'Flutterwave',
        description: 'Pay with your debit/credit card via Flutterwave',
        logo: '/images/flutterwave-logo.png',
        fees: {
          percentage: 0,
          cap: 0,
          flat: 200,
          description: '₦200 flat fee'
        },
        supported_currencies: ['NGN', 'USD'],
        min_amount: 100,
        max_amount: 1000000,
        available: true,
        mode: this.flutterwave.secretKey.includes('FLWSECK-') ? 'live' : 'test'
      });
    }

    return methods;
  }

  /**
   * Calculate total amount including fees
   */
  calculateTotalAmount(amount, provider = 'paystack') {
    const fee = this.getPaymentFees(amount, provider);
    return {
      amount: amount,
      fee: fee,
      total: amount + fee
    };
  }

  /**
   * Validate payment provider configuration
   */
  validateProviderConfig(provider) {
    switch (provider) {
      case 'paystack':
        return !!(this.paystack.secretKey && this.paystack.publicKey && 
                 !this.paystack.secretKey.includes('your_'));
      
      case 'flutterwave':
        return !!(this.flutterwave.secretKey && this.flutterwave.publicKey && 
                 !this.flutterwave.secretKey.includes('your_'));
      
      default:
        return false;
    }
  }

  /**
   * Get provider status
   */
  getProviderStatus() {
    return {
      paystack: {
        configured: this.validateProviderConfig('paystack'),
        mode: this.paystack.secretKey?.includes('sk_live_') ? 'live' : 'test'
      },
      flutterwave: {
        configured: this.validateProviderConfig('flutterwave'),
        mode: this.flutterwave.secretKey?.includes('FLWSECK-') ? 'live' : 'test'
      }
    };
  }
}

module.exports = new PaymentService();
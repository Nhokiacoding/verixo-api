const axios = require('axios');
const { ServiceUnavailableError, AppError } = require('../middleware/errorHandler');

class BlissDigitalsService {
  constructor() {
    this.baseURL = process.env.BLISS_API_URL || 'https://blissdigitals.com/api/server1';
    this.apiToken = process.env.BLISS_API_TOKEN;
    
    if (!this.apiToken) {
      throw new Error('BLISS_API_TOKEN is required in environment variables');
    }

    // Create axios instance with default config
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 30000, // 30 seconds timeout
      headers: {
        'Authorization': `Bearer ${this.apiToken}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });

    // Add request interceptor for logging
    this.client.interceptors.request.use(
      (config) => {
        console.log(`🔄 BlissDigitals API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        console.error('❌ BlissDigitals API Request Error:', error);
        return Promise.reject(error);
      }
    );

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => {
        console.log(`✅ BlissDigitals API Response: ${response.status} ${response.config.url}`);
        return response;
      },
      (error) => {
        console.error('❌ BlissDigitals API Response Error:', error.response?.data || error.message);
        return Promise.reject(this.handleApiError(error));
      }
    );
  }

  /**
   * Handle API errors and convert to appropriate application errors
   */
  handleApiError(error) {
    if (error.response) {
      const { status, data } = error.response;
      
      // API returned error response
      if (data && !data.success) {
        switch (status) {
          case 401:
            return new AppError('Invalid API token', 401);
          case 403:
            return new AppError('API access forbidden', 403);
          case 404:
            return new AppError('API endpoint not found', 404);
          case 429:
            return new AppError('API rate limit exceeded', 429);
          case 500:
            return new ServiceUnavailableError('BlissDigitals API server error');
          default:
            return new AppError(data.message || 'BlissDigitals API error', status);
        }
      }
    } else if (error.request) {
      // Network error
      return new ServiceUnavailableError('Unable to connect to BlissDigitals API');
    }
    
    return new AppError('Unknown API error', 500);
  }

  /**
   * Get available services from BlissDigitals API
   * GET /services
   */
  async getServices() {
    try {
      const response = await this.client.get('/services');
      
      if (!response.data.success) {
        throw new AppError(response.data.message || 'Failed to fetch services', 400);
      }

      return response.data.services || [];
    } catch (error) {
      console.error('Error fetching services from BlissDigitals:', error);
      throw error;
    }
  }

  /**
   * Purchase a number from BlissDigitals API
   * POST /purchase
   */
  async purchaseNumber(serviceCode, areas = null) {
    try {
      const requestBody = { service: serviceCode };
      
      if (areas) {
        requestBody.areas = areas;
      }

      const response = await this.client.post('/purchase', requestBody);
      
      if (!response.data.success) {
        throw new AppError(response.data.message || 'Failed to purchase number', 400);
      }

      return {
        success: true,
        number: response.data.number,
        activationId: response.data.activation_id,
        message: response.data.message
      };
    } catch (error) {
      console.error('Error purchasing number from BlissDigitals:', error);
      throw error;
    }
  }

  /**
   * Check SMS status for a purchased number
   * GET /status/{activationId}
   */
  async checkSmsStatus(activationId) {
    try {
      const response = await this.client.get(`/status/${activationId}`);
      
      if (!response.data.success) {
        throw new AppError(response.data.message || 'Failed to check SMS status', 400);
      }

      return {
        success: true,
        status: response.data.status, // 'pending' or 'done'
        code: response.data.code || null
      };
    } catch (error) {
      console.error('Error checking SMS status from BlissDigitals:', error);
      throw error;
    }
  }

  /**
   * Cancel an order and get refund
   * DELETE /cancel/{activationId}
   */
  async cancelOrder(activationId) {
    try {
      const response = await this.client.delete(`/cancel/${activationId}`);
      
      if (!response.data.success) {
        throw new AppError(response.data.message || 'Failed to cancel order', 400);
      }

      return {
        success: true,
        message: response.data.message
      };
    } catch (error) {
      console.error('Error cancelling order from BlissDigitals:', error);
      throw error;
    }
  }

  /**
   * Batch check SMS status for multiple numbers
   */
  async batchCheckSmsStatus(activationIds) {
    const results = [];
    
    // Process in batches to avoid overwhelming the API
    const batchSize = 5;
    for (let i = 0; i < activationIds.length; i += batchSize) {
      const batch = activationIds.slice(i, i + batchSize);
      
      const batchPromises = batch.map(async (activationId) => {
        try {
          const result = await this.checkSmsStatus(activationId);
          return { activationId, ...result };
        } catch (error) {
          return { 
            activationId, 
            success: false, 
            error: error.message 
          };
        }
      });

      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);

      // Add delay between batches to respect rate limits
      if (i + batchSize < activationIds.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    return results;
  }

  /**
   * Get service availability and pricing
   */
  async getServiceAvailability(serviceCode) {
    try {
      // BlissDigitals doesn't have a specific availability endpoint
      // So we'll use the services endpoint and filter
      const services = await this.getServices();
      const service = services.find(s => s.service_code === serviceCode);
      
      if (!service) {
        return {
          available: false,
          price: null,
          stock: 0
        };
      }

      return {
        available: true,
        price: service.price_ngn,
        stock: 100, // Default stock since API doesn't provide this
        serviceCode: service.service_code,
        serviceName: service.name
      };
    } catch (error) {
      console.error('Error checking service availability:', error);
      return {
        available: false,
        price: null,
        stock: 0,
        error: error.message
      };
    }
  }

  /**
   * Health check for BlissDigitals API
   */
  async healthCheck() {
    try {
      const response = await this.client.get('/services');
      return {
        status: 'healthy',
        responseTime: response.headers['x-response-time'] || 'unknown',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Get API usage statistics (if available)
   */
  async getApiStats() {
    // BlissDigitals API doesn't provide usage stats endpoint
    // This is a placeholder for future implementation
    return {
      requestsToday: 0,
      requestsThisMonth: 0,
      successRate: 0,
      averageResponseTime: 0
    };
  }
}

// Create singleton instance
const blissDigitalsService = new BlissDigitalsService();

module.exports = blissDigitalsService;
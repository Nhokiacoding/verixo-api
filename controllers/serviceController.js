const Service = require('../models/Service');
const blissDigitalsService = require('../services/blissDigitalsService');
const { 
  asyncHandler, 
  NotFoundError, 
  ServiceUnavailableError 
} = require('../middleware/errorHandler');

/**
 * Get all available services
 * GET /api/services
 */
const getServices = asyncHandler(async (req, res) => {
  try {
    // Fetch services from BlissDigitals API
    const apiServices = await blissDigitalsService.getServices();
    
    // Get our local service configurations
    const localServices = await Service.getActive();
    
    // Merge API data with local configurations
    const services = apiServices.map(apiService => {
      // Find matching local service configuration
      const localService = localServices.find(
        local => local.blissDigitals.serviceCode === apiService.service_code
      );
      
      if (localService) {
        // Update local service with latest API data
        localService.blissDigitals.basePrice = apiService.naira_price;
        localService.blissDigitals.lastPriceUpdate = new Date();
        localService.save(); // Save asynchronously
        
        return {
          service_code: apiService.service_code,
          name: localService.name,
          naira_price: localService.currentPrice,
          description: localService.description,
          icon: localService.icon,
          category: localService.category,
          popular: localService.settings.popular,
          success_rate: localService.calculatedSuccessRate,
          availability: localService.availability,
          stock: localService.blissDigitals.stock
        };
      } else {
        // Create new local service if it doesn't exist
        const newService = new Service({
          code: apiService.service_code.toUpperCase(),
          name: apiService.name,
          blissDigitals: {
            serviceCode: apiService.service_code,
            basePrice: apiService.naira_price
          }
        });
        newService.save(); // Save asynchronously
        
        return {
          service_code: apiService.service_code,
          name: apiService.name,
          naira_price: apiService.naira_price,
          description: `Verification service for ${apiService.name}`,
          icon: '📱',
          category: 'social',
          popular: false,
          success_rate: 98.5,
          availability: 'available',
          stock: 100
        };
      }
    });

    res.json({
      success: true,
      data: {
        services,
        total: services.length,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error fetching services:', error);
    throw new ServiceUnavailableError('Unable to fetch services at this time');
  }
});

/**
 * Get service by code
 * GET /api/services/:code
 */
const getServiceByCode = asyncHandler(async (req, res) => {
  const { code } = req.params;
  
  const service = await Service.findOne({ 
    code: code.toUpperCase(),
    status: 'active' 
  });
  
  if (!service) {
    throw new NotFoundError('Service not found');
  }

  // Get latest availability from BlissDigitals
  try {
    const availability = await blissDigitalsService.getServiceAvailability(
      service.blissDigitals.serviceCode
    );
    
    // Update local service data
    service.blissDigitals.available = availability.available;
    if (availability.price) {
      service.blissDigitals.basePrice = availability.price;
    }
    await service.save();
  } catch (error) {
    console.error('Error checking service availability:', error);
  }

  res.json({
    success: true,
    data: {
      service: {
        code: service.code,
        name: service.name,
        description: service.description,
        icon: service.icon,
        category: service.category,
        price: service.currentPrice,
        availability: service.availability,
        success_rate: service.calculatedSuccessRate,
        popular: service.settings.popular,
        featured: service.settings.featured,
        supported_countries: service.metadata.supportedCountries,
        average_delivery_time: service.settings.averageDeliveryTime
      }
    }
  });
});

/**
 * Get popular services
 * GET /api/services/popular
 */
const getPopularServices = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 6;
  
  const services = await Service.getPopular(limit);
  
  res.json({
    success: true,
    data: {
      services: services.map(service => ({
        code: service.code,
        name: service.name,
        description: service.description,
        icon: service.icon,
        price: service.currentPrice,
        availability: service.availability,
        success_rate: service.calculatedSuccessRate,
        total_purchases: service.analytics.totalPurchases
      })),
      total: services.length
    }
  });
});

/**
 * Search services
 * GET /api/services/search
 */
const searchServices = asyncHandler(async (req, res) => {
  const { q: query, category, min_price, max_price } = req.query;
  
  if (!query || query.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Search query must be at least 2 characters long'
    });
  }

  let searchQuery = Service.search(query.trim());
  
  // Add category filter
  if (category) {
    searchQuery = searchQuery.where('category', category);
  }
  
  // Add price range filter
  if (min_price || max_price) {
    const priceFilter = {};
    if (min_price) priceFilter.$gte = parseFloat(min_price);
    if (max_price) priceFilter.$lte = parseFloat(max_price);
    
    searchQuery = searchQuery.where('blissDigitals.basePrice', priceFilter);
  }
  
  const services = await searchQuery.limit(20);
  
  res.json({
    success: true,
    data: {
      services: services.map(service => ({
        code: service.code,
        name: service.name,
        description: service.description,
        icon: service.icon,
        category: service.category,
        price: service.currentPrice,
        availability: service.availability,
        success_rate: service.calculatedSuccessRate
      })),
      total: services.length,
      query: query.trim()
    }
  });
});

/**
 * Get service categories
 * GET /api/services/categories
 */
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Service.aggregate([
    { $match: { status: 'active' } },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        services: {
          $push: {
            code: '$code',
            name: '$name',
            icon: '$icon'
          }
        }
      }
    },
    { $sort: { count: -1 } }
  ]);

  res.json({
    success: true,
    data: {
      categories: categories.map(cat => ({
        name: cat._id,
        count: cat.count,
        services: cat.services.slice(0, 3) // Show top 3 services per category
      }))
    }
  });
});

/**
 * Get service analytics
 * GET /api/services/analytics
 */
const getServiceAnalytics = asyncHandler(async (req, res) => {
  const { start_date, end_date } = req.query;
  
  const analytics = await Service.getAnalytics(start_date, end_date);
  
  res.json({
    success: true,
    data: {
      analytics: analytics[0] || {
        totalServices: 0,
        totalPurchases: 0,
        totalRevenue: 0,
        avgSuccessRate: 0,
        popularServices: []
      }
    }
  });
});

/**
 * Check service availability
 * GET /api/services/:code/availability
 */
const checkAvailability = asyncHandler(async (req, res) => {
  const { code } = req.params;
  
  const service = await Service.findOne({ 
    code: code.toUpperCase(),
    status: 'active' 
  });
  
  if (!service) {
    throw new NotFoundError('Service not found');
  }

  try {
    // Check real-time availability from BlissDigitals
    const availability = await blissDigitalsService.getServiceAvailability(
      service.blissDigitals.serviceCode
    );
    
    // Update local service
    service.blissDigitals.available = availability.available;
    if (availability.price) {
      service.blissDigitals.basePrice = availability.price;
    }
    await service.save();
    
    res.json({
      success: true,
      data: {
        service_code: service.code,
        available: availability.available,
        price: service.currentPrice,
        stock: availability.stock || service.blissDigitals.stock,
        last_updated: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error checking availability:', error);
    
    // Return cached availability if API fails
    res.json({
      success: true,
      data: {
        service_code: service.code,
        available: service.blissDigitals.available,
        price: service.currentPrice,
        stock: service.blissDigitals.stock,
        last_updated: service.blissDigitals.lastPriceUpdate,
        note: 'Using cached data due to API unavailability'
      }
    });
  }
});

/**
 * Sync services with BlissDigitals API
 * POST /api/services/sync
 */
const syncServices = asyncHandler(async (req, res) => {
  try {
    // Fetch latest services from BlissDigitals
    const apiServices = await blissDigitalsService.getServices();
    
    let created = 0;
    let updated = 0;
    
    for (const apiService of apiServices) {
      const existingService = await Service.findOne({
        'blissDigitals.serviceCode': apiService.service_code
      });
      
      if (existingService) {
        // Update existing service
        existingService.blissDigitals.basePrice = apiService.naira_price;
        existingService.blissDigitals.lastPriceUpdate = new Date();
        await existingService.save();
        updated++;
      } else {
        // Create new service
        const newService = new Service({
          code: apiService.service_code.toUpperCase(),
          name: apiService.name,
          blissDigitals: {
            serviceCode: apiService.service_code,
            basePrice: apiService.naira_price
          }
        });
        await newService.save();
        created++;
      }
    }
    
    res.json({
      success: true,
      message: 'Services synchronized successfully',
      data: {
        created,
        updated,
        total: apiServices.length,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error syncing services:', error);
    throw new ServiceUnavailableError('Failed to sync services');
  }
});

module.exports = {
  getServices,
  getServiceByCode,
  getPopularServices,
  searchServices,
  getCategories,
  getServiceAnalytics,
  checkAvailability,
  syncServices
};
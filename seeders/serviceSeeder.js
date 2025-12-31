const mongoose = require('mongoose');
const Service = require('../models/Service');
require('dotenv').config();

const defaultUSAServices = [
  {
    code: 'WA',
    name: 'WhatsApp',
    description: 'Instant verification for WhatsApp accounts',
    icon: '📱',
    category: 'messaging',
    status: 'active',
    pricing: [{
      country: 'US',
      price: 3200,
      currency: 'NGN',
      markup: 2720
    }],
    blissDigitals: {
      serviceCode: 'wa',
      basePrice: 480,
      lastPriceUpdate: new Date(),
      available: true,
      stock: 100
    },
    settings: {
      popular: true,
      featured: true,
      minPrice: 100,
      maxPrice: 10000,
      successRate: 98.5,
      averageDeliveryTime: 120
    },
    metadata: {
      supportedCountries: ['US'],
      tags: ['messaging', 'social', 'verification'],
      requirements: ['Valid phone number access'],
      limitations: ['20-minute active duration']
    }
  },
  {
    code: 'TG',
    name: 'Telegram',
    description: 'Fast activation for Telegram accounts',
    icon: '✈️',
    category: 'messaging',
    status: 'active',
    pricing: [{
      country: 'US',
      price: 3200,
      currency: 'NGN',
      markup: 2700
    }],
    blissDigitals: {
      serviceCode: 'tg',
      basePrice: 500,
      lastPriceUpdate: new Date(),
      available: true,
      stock: 100
    },
    settings: {
      popular: true,
      featured: false,
      minPrice: 100,
      maxPrice: 10000,
      successRate: 97.8,
      averageDeliveryTime: 90
    },
    metadata: {
      supportedCountries: ['US'],
      tags: ['messaging', 'secure', 'verification'],
      requirements: ['Valid phone number access'],
      limitations: ['20-minute active duration']
    }
  },
  {
    code: 'IG',
    name: 'Instagram',
    description: 'Premium numbers for Instagram verification',
    icon: '📷',
    category: 'social',
    status: 'active',
    pricing: [{
      country: 'US',
      price: 3500,
      currency: 'NGN',
      markup: 3200
    }],
    blissDigitals: {
      serviceCode: 'ig',
      basePrice: 600,
      lastPriceUpdate: new Date(),
      available: true,
      stock: 100
    },
    settings: {
      popular: false,
      featured: true,
      minPrice: 100,
      maxPrice: 10000,
      successRate: 96.5,
      averageDeliveryTime: 150
    },
    metadata: {
      supportedCountries: ['US'],
      tags: ['social', 'photo', 'verification'],
      requirements: ['Valid phone number access'],
      limitations: ['20-minute active duration']
    }
  },
  {
    code: 'FB',
    name: 'Facebook',
    description: 'Quick verification for Facebook accounts',
    icon: '👥',
    category: 'social',
    status: 'active',
    pricing: [{
      country: 'US',
      price: 3400,
      currency: 'NGN',
      markup: 3000
    }],
    blissDigitals: {
      serviceCode: 'fb',
      basePrice: 550,
      lastPriceUpdate: new Date(),
      available: true,
      stock: 100
    },
    settings: {
      popular: false,
      featured: false,
      minPrice: 100,
      maxPrice: 10000,
      successRate: 95.2,
      averageDeliveryTime: 180
    },
    metadata: {
      supportedCountries: ['US'],
      tags: ['social', 'networking', 'verification'],
      requirements: ['Valid phone number access'],
      limitations: ['20-minute active duration']
    }
  },
  {
    code: 'TW',
    name: 'Twitter/X',
    description: 'Verified numbers for Twitter/X accounts',
    icon: '🐦',
    category: 'social',
    status: 'active',
    pricing: [{
      country: 'US',
      price: 3500,
      currency: 'NGN',
      markup: 3000
    }],
    blissDigitals: {
      serviceCode: 'tw',
      basePrice: 650,
      lastPriceUpdate: new Date(),
      available: true,
      stock: 100
    },
    settings: {
      popular: false,
      featured: false,
      minPrice: 100,
      maxPrice: 10000,
      successRate: 94.8,
      averageDeliveryTime: 200
    },
    metadata: {
      supportedCountries: ['US'],
      tags: ['social', 'microblogging', 'verification'],
      requirements: ['Valid phone number access'],
      limitations: ['20-minute active duration']
    }
  },
  {
    code: 'TT',
    name: 'TikTok',
    description: 'Premium service for TikTok verification',
    icon: '🎵',
    category: 'social',
    status: 'active',
    pricing: [{
      country: 'US',
      price: 3500,
      currency: 'NGN',
      markup: 3000
    }],
    blissDigitals: {
      serviceCode: 'tt',
      basePrice: 700,
      lastPriceUpdate: new Date(),
      available: true,
      stock: 100
    },
    settings: {
      popular: false,
      featured: true,
      minPrice: 100,
      maxPrice: 10000,
      successRate: 93.5,
      averageDeliveryTime: 160
    },
    metadata: {
      supportedCountries: ['US'],
      tags: ['social', 'video', 'verification'],
      requirements: ['Valid phone number access'],
      limitations: ['20-minute active duration']
    }
  },
  {
    code: 'DISCORD',
    name: 'Discord',
    description: 'Gaming community verification',
    icon: '🎮',
    category: 'gaming',
    status: 'active',
    pricing: [{
      country: 'US',
      price: 3300,
      currency: 'NGN',
      markup: 3000
    }],
    blissDigitals: {
      serviceCode: 'discord',
      basePrice: 450,
      lastPriceUpdate: new Date(),
      available: true,
      stock: 100
    },
    settings: {
      popular: false,
      featured: false,
      minPrice: 100,
      maxPrice: 10000,
      successRate: 97.2,
      averageDeliveryTime: 120
    },
    metadata: {
      supportedCountries: ['US'],
      tags: ['gaming', 'community', 'verification'],
      requirements: ['Valid phone number access'],
      limitations: ['20-minute active duration']
    }
  },
  {
    code: 'SIGNAL',
    name: 'Signal',
    description: 'Secure messaging verification',
    icon: '🔒',
    category: 'messaging',
    status: 'active',
    pricing: [{
      country: 'US',
      price: 3200,
      currency: 'NGN',
      markup: 2700
    }],
    blissDigitals: {
      serviceCode: 'signal',
      basePrice: 500,
      lastPriceUpdate: new Date(),
      available: true,
      stock: 100
    },
    settings: {
      popular: false,
      featured: false,
      minPrice: 100,
      maxPrice: 10000,
      successRate: 98.8,
      averageDeliveryTime: 100
    },
    metadata: {
      supportedCountries: ['US'],
      tags: ['messaging', 'secure', 'privacy', 'verification'],
      requirements: ['Valid phone number access'],
      limitations: ['20-minute active duration']
    }
  }
];

async function seedServices() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing services
    await Service.deleteMany({});
    console.log('Cleared existing services');

    // Insert new services
    const services = await Service.insertMany(defaultUSAServices);
    console.log(`✅ Successfully seeded ${services.length} services`);

    // Display seeded services
    services.forEach(service => {
      console.log(`   📱 ${service.name} (${service.code}) - ₦${service.currentPrice}`);
    });

    console.log('\n🎉 Service seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding services:', error);
    process.exit(1);
  }
}

// Run seeder if called directly
if (require.main === module) {
  seedServices();
}

module.exports = { seedServices, defaultUSAServices };
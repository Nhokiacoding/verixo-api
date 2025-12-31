const mongoose = require('mongoose');
const Service = require('./models/Service');
require('dotenv').config();

// Default USA Services
const defaultServices = [
  {
    code: 'WA',
    name: 'WhatsApp',
    description: 'Instant verification for WhatsApp accounts',
    icon: '📱',
    category: 'messaging',
    blissDigitals: {
      serviceCode: 'wa',
      basePrice: 2800,
      available: true,
      stock: 1000
    },
    pricing: [{
      country: 'US',
      price: 3200,
      currency: 'NGN',
      markup: 400
    }],
    settings: {
      popular: true,
      successRate: 98.5,
      averageDeliveryTime: 120
    }
  },
  {
    code: 'TG',
    name: 'Telegram',
    description: 'Fast activation for Telegram accounts',
    icon: '✈️',
    category: 'messaging',
    blissDigitals: {
      serviceCode: 'tg',
      basePrice: 2800,
      available: true,
      stock: 1000
    },
    pricing: [{
      country: 'US',
      price: 3200,
      currency: 'NGN',
      markup: 400
    }],
    settings: {
      popular: true,
      successRate: 98.0,
      averageDeliveryTime: 90
    }
  },
  {
    code: 'IG',
    name: 'Instagram',
    description: 'Premium numbers for Instagram verification',
    icon: '📷',
    category: 'social',
    blissDigitals: {
      serviceCode: 'ig',
      basePrice: 3000,
      available: true,
      stock: 800
    },
    pricing: [{
      country: 'US',
      price: 3500,
      currency: 'NGN',
      markup: 500
    }],
    settings: {
      popular: false,
      successRate: 97.5,
      averageDeliveryTime: 180
    }
  },
  {
    code: 'FB',
    name: 'Facebook',
    description: 'Quick verification for Facebook accounts',
    icon: '👥',
    category: 'social',
    blissDigitals: {
      serviceCode: 'fb',
      basePrice: 2900,
      available: true,
      stock: 900
    },
    pricing: [{
      country: 'US',
      price: 3400,
      currency: 'NGN',
      markup: 500
    }],
    settings: {
      popular: false,
      successRate: 96.8,
      averageDeliveryTime: 150
    }
  },
  {
    code: 'TW',
    name: 'Twitter/X',
    description: 'Verified numbers for Twitter/X accounts',
    icon: '🐦',
    category: 'social',
    blissDigitals: {
      serviceCode: 'tw',
      basePrice: 3000,
      available: true,
      stock: 700
    },
    pricing: [{
      country: 'US',
      price: 3500,
      currency: 'NGN',
      markup: 500
    }],
    settings: {
      popular: false,
      successRate: 97.2,
      averageDeliveryTime: 200
    }
  },
  {
    code: 'TT',
    name: 'TikTok',
    description: 'Premium service for TikTok verification',
    icon: '🎵',
    category: 'social',
    blissDigitals: {
      serviceCode: 'tt',
      basePrice: 3000,
      available: true,
      stock: 600
    },
    pricing: [{
      country: 'US',
      price: 3500,
      currency: 'NGN',
      markup: 500
    }],
    settings: {
      popular: false,
      successRate: 96.5,
      averageDeliveryTime: 240
    }
  },
  {
    code: 'DISCORD',
    name: 'Discord',
    description: 'Gaming community verification',
    icon: '🎮',
    category: 'gaming',
    blissDigitals: {
      serviceCode: 'discord',
      basePrice: 2850,
      available: true,
      stock: 500
    },
    pricing: [{
      country: 'US',
      price: 3300,
      currency: 'NGN',
      markup: 450
    }],
    settings: {
      popular: false,
      successRate: 98.2,
      averageDeliveryTime: 160
    }
  },
  {
    code: 'SIGNAL',
    name: 'Signal',
    description: 'Secure messaging verification',
    icon: '🔒',
    category: 'messaging',
    blissDigitals: {
      serviceCode: 'signal',
      basePrice: 2800,
      available: true,
      stock: 400
    },
    pricing: [{
      country: 'US',
      price: 3200,
      currency: 'NGN',
      markup: 400
    }],
    settings: {
      popular: false,
      successRate: 97.8,
      averageDeliveryTime: 140
    }
  }
];

async function seedServices() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/virtnum_sms_platform');
    console.log('Connected to MongoDB');

    // Clear existing services
    await Service.deleteMany({});
    console.log('Cleared existing services');

    // Insert default services
    const services = await Service.insertMany(defaultServices);
    console.log(`✅ Seeded ${services.length} services successfully`);

    // Display seeded services
    services.forEach(service => {
      console.log(`   - ${service.name} (${service.code}): ₦${service.currentPrice}`);
    });

    console.log('\n🎉 Service seeding completed successfully!');
    
  } catch (error) {
    console.error('❌ Error seeding services:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
}

// Run the seeder
if (require.main === module) {
  seedServices();
}

module.exports = { seedServices, defaultServices };
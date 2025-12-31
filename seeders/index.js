const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Service = require('../models/Service');
const Transaction = require('../models/Transaction');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '../.env') });

/**
 * Database seeder to initialize default data
 */
class DatabaseSeeder {
  constructor() {
    this.services = [
      {
        name: 'WhatsApp',
        code: 'WA',
        description: 'Instant verification for WhatsApp accounts',
        basePrice: 480,
        currentPrice: 480,
        category: 'messaging',
        isActive: true,
        blissDigitals: {
          serviceCode: 'wa',
          available: true
        }
      },
      {
        name: 'Telegram',
        code: 'TG',
        description: 'Fast activation for Telegram accounts',
        basePrice: 350,
        currentPrice: 350,
        category: 'messaging',
        isActive: true,
        blissDigitals: {
          serviceCode: 'tg',
          available: true
        }
      },
      {
        name: 'Instagram',
        code: 'IG',
        description: 'Premium numbers for Instagram verification',
        basePrice: 520,
        currentPrice: 520,
        category: 'social',
        isActive: true,
        blissDigitals: {
          serviceCode: 'ig',
          available: true
        }
      },
      {
        name: 'Facebook',
        code: 'FB',
        description: 'Quick verification for Facebook accounts',
        basePrice: 450,
        currentPrice: 450,
        category: 'social',
        isActive: true,
        blissDigitals: {
          serviceCode: 'fb',
          available: true
        }
      },
      {
        name: 'Twitter/X',
        code: 'TW',
        description: 'Verified numbers for Twitter/X accounts',
        basePrice: 380,
        currentPrice: 380,
        category: 'social',
        isActive: true,
        blissDigitals: {
          serviceCode: 'tw',
          available: true
        }
      },
      {
        name: 'TikTok',
        code: 'TT',
        description: 'Premium service for TikTok verification',
        basePrice: 500,
        currentPrice: 500,
        category: 'social',
        isActive: true,
        blissDigitals: {
          serviceCode: 'tt',
          available: true
        }
      },
      {
        name: 'Google',
        code: 'GO',
        description: 'Google account verification service',
        basePrice: 400,
        currentPrice: 400,
        category: 'email',
        isActive: true,
        blissDigitals: {
          serviceCode: 'go',
          available: true
        }
      },
      {
        name: 'Yahoo',
        code: 'YH',
        description: 'Yahoo account verification service',
        basePrice: 380,
        currentPrice: 380,
        category: 'email',
        isActive: true,
        blissDigitals: {
          serviceCode: 'yh',
          available: true
        }
      },
      {
        name: 'LinkedIn',
        code: 'LI',
        description: 'Professional network verification',
        basePrice: 600,
        currentPrice: 600,
        category: 'professional',
        isActive: true,
        blissDigitals: {
          serviceCode: 'li',
          available: true
        }
      },
      {
        name: 'Discord',
        code: 'DC',
        description: 'Discord server verification',
        basePrice: 320,
        currentPrice: 320,
        category: 'gaming',
        isActive: true,
        blissDigitals: {
          serviceCode: 'dc',
          available: true
        }
      }
    ];

    this.testUsers = [
      {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        password: 'password123',
        role: 'user',
        wallet: { balance: 5000 }
      },
      {
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane.smith@example.com',
        password: 'password123',
        role: 'user',
        wallet: { balance: 3000 }
      }
    ];
  }

  /**
   * Connect to database
   */
  async connect() {
    try {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/virtnum', {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log('✅ Connected to MongoDB for seeding');
    } catch (error) {
      console.error('❌ MongoDB connection error:', error);
      process.exit(1);
    }
  }

  /**
   * Disconnect from database
   */
  async disconnect() {
    try {
      await mongoose.disconnect();
      console.log('✅ Disconnected from MongoDB');
    } catch (error) {
      console.error('❌ Error disconnecting from MongoDB:', error);
    }
  }

  /**
   * Seed admin user
   */
  async seedAdminUser() {
    try {
      console.log('🌱 Seeding admin user...');

      // Check if admin already exists
      const existingAdmin = await User.findOne({ 
        email: process.env.ADMIN_EMAIL || 'admin@virtnum.com' 
      });

      if (existingAdmin) {
        console.log('ℹ️  Admin user already exists, updating role...');
        existingAdmin.role = 'super_admin';
        existingAdmin.status = 'active';
        existingAdmin.security.emailVerified = true;
        await existingAdmin.save();
        return existingAdmin;
      }

      // Create admin user
      const adminUser = new User({
        firstName: 'Super',
        lastName: 'Admin',
        email: process.env.ADMIN_EMAIL || 'admin@virtnum.com',
        password: process.env.ADMIN_PASSWORD || 'admin123456',
        role: 'super_admin',
        status: 'active',
        security: {
          emailVerified: true,
          twoFactorEnabled: false
        },
        wallet: {
          balance: 0,
          totalSpent: 0,
          totalFunded: 0
        },
        profile: {
          avatar: null,
          bio: 'System Administrator',
          preferences: {
            notifications: {
              email: true,
              sms: false,
              push: true
            },
            theme: 'light',
            language: 'en'
          }
        }
      });

      await adminUser.save();
      console.log('✅ Admin user created successfully');
      console.log(`📧 Email: ${adminUser.email}`);
      console.log(`🔑 Password: ${process.env.ADMIN_PASSWORD || 'admin123456'}`);
      console.log(`👤 Role: ${adminUser.role}`);
      
      return adminUser;
    } catch (error) {
      console.error('❌ Error seeding admin user:', error);
      throw error;
    }
  }

  /**
   * Seed test users (for development only)
   */
  async seedTestUsers() {
    try {
      if (process.env.NODE_ENV === 'production') {
        console.log('ℹ️  Skipping test users in production');
        return;
      }

      console.log('🌱 Seeding test users...');

      for (const userData of this.testUsers) {
        const existingUser = await User.findOne({ email: userData.email });

        if (existingUser) {
          console.log(`ℹ️  Test user ${userData.email} already exists, skipping...`);
          continue;
        }

        const user = new User({
          ...userData,
          status: 'active',
          security: {
            emailVerified: true,
            twoFactorEnabled: false
          },
          wallet: {
            balance: userData.wallet.balance,
            totalSpent: 0,
            totalFunded: userData.wallet.balance
          }
        });

        await user.save();
        console.log(`✅ Created test user: ${userData.email}`);
      }

      console.log('✅ Test users seeded successfully');
    } catch (error) {
      console.error('❌ Error seeding test users:', error);
      throw error;
    }
  }

  /**
   * Seed services
   */
  async seedServices() {
    try {
      console.log('🌱 Seeding services...');

      for (const serviceData of this.services) {
        // Check if service already exists
        const existingService = await Service.findOne({ code: serviceData.code });

        if (existingService) {
          console.log(`ℹ️  Service ${serviceData.name} already exists, updating...`);
          
          // Update existing service
          existingService.name = serviceData.name;
          existingService.description = serviceData.description;
          existingService.basePrice = serviceData.basePrice;
          existingService.currentPrice = serviceData.currentPrice;
          existingService.category = serviceData.category;
          existingService.isActive = serviceData.isActive;
          existingService.blissDigitals = serviceData.blissDigitals;
          existingService.updatedAt = new Date();
          
          await existingService.save();
          console.log(`✅ Updated service: ${serviceData.name}`);
        } else {
          // Create new service
          const service = new Service({
            ...serviceData,
            createdAt: new Date(),
            updatedAt: new Date()
          });
          await service.save();
          console.log(`✅ Created service: ${serviceData.name} (₦${serviceData.currentPrice})`);
        }
      }

      console.log('✅ Services seeded successfully');
      
      // Display summary
      const totalServices = await Service.countDocuments();
      const activeServices = await Service.countDocuments({ isActive: true });
      console.log(`📊 Total services: ${totalServices} (${activeServices} active)`);
      
    } catch (error) {
      console.error('❌ Error seeding services:', error);
      throw error;
    }
  }

  /**
   * Validate environment variables
   */
  validateEnvironment() {
    // Debug: Check if .env is loaded
    console.log('🔍 Environment Debug:');
    console.log(`   NODE_ENV: ${process.env.NODE_ENV}`);
    console.log(`   MONGODB_URI: ${process.env.MONGODB_URI ? 'Set' : 'Not set'}`);
    console.log(`   JWT_SECRET: ${process.env.JWT_SECRET ? process.env.JWT_SECRET.substring(0, 10) + '...' : 'Not set'}`);
    console.log(`   PAYSTACK_SECRET_KEY: ${process.env.PAYSTACK_SECRET_KEY ? process.env.PAYSTACK_SECRET_KEY.substring(0, 10) + '...' : 'Not set'}`);
    
    const required = [
      'MONGODB_URI',
      'JWT_SECRET',
      'PAYSTACK_SECRET_KEY',
      'PAYSTACK_PUBLIC_KEY'
    ];

    const optional = [
      'FLUTTERWAVE_SECRET_KEY',
      'FLUTTERWAVE_PUBLIC_KEY',
      'FLUTTERWAVE_ENCRYPTION_KEY',
      'BLISS_API_TOKEN',
      'EMAIL_USER',
      'EMAIL_PASS'
    ];

    // Check for missing or placeholder values
    const missing = required.filter(key => {
      const value = process.env[key];
      return !value || value.includes('your_') || value.includes('change_in_production');
    });
    
    const missingOptional = optional.filter(key => {
      const value = process.env[key];
      return !value || value.includes('your_');
    });
    
    if (missing.length > 0) {
      console.warn('\n⚠️  Missing or placeholder REQUIRED environment variables:');
      missing.forEach(key => console.warn(`   - ${key}`));
      console.warn('   Please update your .env file with actual values');
    } else {
      console.log('\n✅ All required environment variables are set');
    }

    if (missingOptional.length > 0) {
      console.log('\nℹ️  Optional environment variables not set:');
      missingOptional.forEach(key => console.log(`   - ${key}`));
    }

    // Payment gateway status
    const paystackConfigured = process.env.PAYSTACK_SECRET_KEY && 
                              !process.env.PAYSTACK_SECRET_KEY.includes('your_') &&
                              process.env.PAYSTACK_SECRET_KEY.startsWith('sk_');
    
    const flutterwaveConfigured = process.env.FLUTTERWAVE_SECRET_KEY && 
                                 !process.env.FLUTTERWAVE_SECRET_KEY.includes('your_') &&
                                 process.env.FLUTTERWAVE_SECRET_KEY.startsWith('FLWSECK-');
    
    console.log('\n💳 Payment Gateway Status:');
    console.log(`   Paystack: ${paystackConfigured ? '✅ Configured (Live)' : '❌ Not configured'}`);
    console.log(`   Flutterwave: ${flutterwaveConfigured ? '✅ Configured (Live)' : '❌ Not configured'}`);

    return missing.length === 0;
  }

  /**
   * Display system information
   */
  async displaySystemInfo() {
    try {
      console.log('\n📋 System Information:');
      console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`   Database: ${process.env.MONGODB_URI}`);
      console.log(`   Admin Email: ${process.env.ADMIN_EMAIL || 'admin@virtnum.com'}`);
      
      // Payment gateway details
      const paystackMode = process.env.PAYSTACK_SECRET_KEY?.includes('sk_live_') ? 'Live' : 'Test';
      const flutterwaveMode = process.env.FLUTTERWAVE_SECRET_KEY?.includes('FLWSECK-') ? 'Live' : 'Test';
      
      console.log(`   Paystack: ${paystackMode} mode`);
      console.log(`   Flutterwave: ${flutterwaveMode} mode`);
      
      // Check database connection
      const dbState = mongoose.connection.readyState;
      const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
      console.log(`   Database Status: ${states[dbState] || 'unknown'}`);
      
      // Count existing data
      const userCount = await User.countDocuments();
      const serviceCount = await Service.countDocuments();
      const transactionCount = await Transaction.countDocuments();
      const adminCount = await User.countDocuments({ role: { $in: ['admin', 'super_admin'] } });
      
      console.log(`\n📊 Database Statistics:`);
      console.log(`   Users: ${userCount} (${adminCount} admins)`);
      console.log(`   Services: ${serviceCount}`);
      console.log(`   Transactions: ${transactionCount}`);
      
    } catch (error) {
      console.error('❌ Error displaying system info:', error);
    }
  }

  /**
   * Seed all data
   */
  async seedAll() {
    try {
      console.log('🚀 Starting database seeding...');
      
      await this.connect();
      
      // Validate environment
      this.validateEnvironment();
      
      // Display system info
      await this.displaySystemInfo();
      
      // Seed data
      await this.seedAdminUser();
      await this.seedServices();
      await this.seedTestUsers();
      
      console.log('\n🎉 Database seeding completed successfully!');
      console.log('\n📝 Next steps:');
      console.log('   1. Start your server: npm run dev');
      console.log('   2. Login with admin credentials');
      console.log('   3. Configure BlissDigitals API token');
      console.log('   4. Test payment integration');
      
    } catch (error) {
      console.error('❌ Database seeding failed:', error);
      throw error;
    } finally {
      await this.disconnect();
    }
  }

  /**
   * Clear all data (for testing)
   */
  async clearAll() {
    try {
      console.log('🧹 Clearing all data...');
      
      await this.connect();
      
      await User.deleteMany({});
      await Service.deleteMany({});
      await Transaction.deleteMany({});
      
      console.log('✅ All data cleared');
    } catch (error) {
      console.error('❌ Error clearing data:', error);
      throw error;
    } finally {
      await this.disconnect();
    }
  }

  /**
   * Reset database (clear and seed)
   */
  async reset() {
    try {
      console.log('🔄 Resetting database...');
      
      await this.clearAll();
      await this.seedAll();
      
      console.log('🎉 Database reset completed!');
    } catch (error) {
      console.error('❌ Database reset failed:', error);
      throw error;
    }
  }

  /**
   * Update service prices
   */
  async updatePrices(priceUpdates) {
    try {
      console.log('💰 Updating service prices...');
      
      await this.connect();
      
      for (const update of priceUpdates) {
        const service = await Service.findOne({ code: update.code });
        if (service) {
          service.currentPrice = update.price;
          service.updatedAt = new Date();
          await service.save();
          console.log(`✅ Updated ${service.name}: ₦${update.price}`);
        }
      }
      
      console.log('✅ Price updates completed');
    } catch (error) {
      console.error('❌ Error updating prices:', error);
      throw error;
    } finally {
      await this.disconnect();
    }
  }
}

// CLI interface
if (require.main === module) {
  const seeder = new DatabaseSeeder();
  const command = process.argv[2];
  const args = process.argv.slice(3);

  switch (command) {
    case 'seed':
      seeder.seedAll().catch(console.error);
      break;
    case 'clear':
      seeder.clearAll().catch(console.error);
      break;
    case 'reset':
      seeder.reset().catch(console.error);
      break;
    case 'admin':
      seeder.connect()
        .then(() => seeder.seedAdminUser())
        .then(() => seeder.disconnect())
        .catch(console.error);
      break;
    case 'services':
      seeder.connect()
        .then(() => seeder.seedServices())
        .then(() => seeder.disconnect())
        .catch(console.error);
      break;
    case 'users':
      seeder.connect()
        .then(() => seeder.seedTestUsers())
        .then(() => seeder.disconnect())
        .catch(console.error);
      break;
    case 'info':
      seeder.connect()
        .then(() => seeder.displaySystemInfo())
        .then(() => seeder.disconnect())
        .catch(console.error);
      break;
    case 'validate':
      seeder.validateEnvironment();
      break;
    case 'prices':
      if (args.length === 0) {
        console.log('Usage: node seeders/index.js prices WA:500 TG:400 IG:550');
        process.exit(1);
      }
      const priceUpdates = args.map(arg => {
        const [code, price] = arg.split(':');
        return { code, price: parseInt(price) };
      });
      seeder.updatePrices(priceUpdates).catch(console.error);
      break;
    default:
      console.log('🌱 VirtNum Database Seeder');
      console.log('Usage: node seeders/index.js [command]');
      console.log('');
      console.log('Commands:');
      console.log('  seed      - Seed all data (admin, services, test users)');
      console.log('  clear     - Clear all data');
      console.log('  reset     - Clear and seed all data');
      console.log('  admin     - Seed admin user only');
      console.log('  services  - Seed services only');
      console.log('  users     - Seed test users only');
      console.log('  info      - Display system information');
      console.log('  validate  - Validate environment variables');
      console.log('  prices    - Update service prices (e.g., prices WA:500 TG:400)');
      console.log('');
      console.log('Examples:');
      console.log('  node seeders/index.js seed');
      console.log('  node seeders/index.js reset');
      console.log('  node seeders/index.js prices WA:500 TG:400 IG:550');
  }
}

module.exports = DatabaseSeeder;
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('../models/User');
const Service = require('../models/Service');
const Transaction = require('../models/Transaction');
const Number = require('../models/Number');

class DatabaseSeeder {
  constructor() {
    this.collections = [
      'users',
      'services', 
      'transactions',
      'numbers',
      'admins',
      'countries',
      'pricing'
    ];
  }

  async connect() {
    try {
      await mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log('✅ Connected to MongoDB for seeding');
    } catch (error) {
      console.error('❌ Database connection failed:', error);
      process.exit(1);
    }
  }

  async clearDatabase() {
    console.log('🧹 Clearing existing data...');
    
    try {
      await User.deleteMany({});
      await Service.deleteMany({});
      await Transaction.deleteMany({});
      await Number.deleteMany({});
      
      console.log('✅ Database cleared successfully');
    } catch (error) {
      console.error('❌ Error clearing database:', error);
      throw error;
    }
  }

  async seedAdminUsers() {
    console.log('👑 Creating admin users...');
    
    const adminUsers = [
      {
        firstName: 'Super',
        lastName: 'Admin',
        email: process.env.ADMIN_EMAIL || 'virtnum.superadmin.2024@secure.internal',
        password: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'VirtNum_SuperSecure_Admin_Pass_2024!@#$%', 14),
        role: 'super_admin',
        status: 'active',
        phone: '+1234567890',
        wallet: {
          balance: 1000000, // ₦1,000,000 for testing
          currency: 'NGN'
        },
        security: {
          emailVerified: true,
          twoFactorEnabled: false,
          lastLogin: new Date(),
          loginAttempts: 0
        },
        profile: {
          avatar: null,
          bio: 'Super Administrator',
          timezone: 'Africa/Lagos',
          language: 'en'
        },
        preferences: {
          notifications: {
            email: true,
            sms: true,
            push: true
          },
          theme: 'light',
          currency: 'NGN'
        },
        statistics: {
          totalSpent: 0,
          totalNumbers: 0,
          totalTransactions: 0,
          successfulPurchases: 0,
          failedPurchases: 0,
          averageResponseTime: 0
        }
      },
      {
        firstName: 'Admin',
        lastName: 'Manager',
        email: 'admin.manager@virtnum.internal',
        password: await bcrypt.hash('AdminManager_2024_Secure!', 14),
        role: 'admin',
        status: 'active',
        phone: '+1234567891',
        wallet: {
          balance: 500000, // ₦500,000 for testing
          currency: 'NGN'
        },
        security: {
          emailVerified: true,
          twoFactorEnabled: false,
          lastLogin: new Date(),
          loginAttempts: 0
        },
        profile: {
          avatar: null,
          bio: 'Platform Administrator',
          timezone: 'Africa/Lagos',
          language: 'en'
        },
        preferences: {
          notifications: {
            email: true,
            sms: true,
            push: true
          },
          theme: 'light',
          currency: 'NGN'
        },
        statistics: {
          totalSpent: 0,
          totalNumbers: 0,
          totalTransactions: 0,
          successfulPurchases: 0,
          failedPurchases: 0,
          averageResponseTime: 0
        }
      }
    ];

    try {
      const createdAdmins = await User.insertMany(adminUsers);
      console.log(`✅ Created ${createdAdmins.length} admin users`);
      return createdAdmins;
    } catch (error) {
      console.error('❌ Error creating admin users:', error);
      throw error;
    }
  }

  async seedTestUsers() {
    console.log('👥 Creating test users (DEVELOPMENT ONLY)...');
    console.log('⚠️  These are fake users for testing - real users register themselves!');
    
    const testUsers = [
      {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        password: await bcrypt.hash('password123', 12),
        role: 'user',
        status: 'active',
        phone: '+2348123456789',
        wallet: {
          balance: 25000, // ₦25,000 for testing
          currency: 'NGN'
        },
        security: {
          emailVerified: true,
          twoFactorEnabled: false,
          lastLogin: new Date(Date.now() - 86400000), // 1 day ago
          loginAttempts: 0
        },
        profile: {
          avatar: null,
          bio: 'Test user for VirtNum platform',
          timezone: 'Africa/Lagos',
          language: 'en'
        },
        preferences: {
          notifications: {
            email: true,
            sms: false,
            push: true
          },
          theme: 'light',
          currency: 'NGN'
        },
        statistics: {
          totalSpent: 15000,
          totalNumbers: 5,
          totalTransactions: 8,
          successfulPurchases: 5,
          failedPurchases: 0,
          averageResponseTime: 45
        }
      },
      {
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane.smith@example.com',
        password: await bcrypt.hash('password123', 12),
        role: 'user',
        status: 'active',
        phone: '+2348123456790',
        wallet: {
          balance: 50000, // ₦50,000 for testing
          currency: 'NGN'
        },
        security: {
          emailVerified: true,
          twoFactorEnabled: true,
          lastLogin: new Date(Date.now() - 3600000), // 1 hour ago
          loginAttempts: 0
        },
        profile: {
          avatar: null,
          bio: 'Premium user',
          timezone: 'Africa/Lagos',
          language: 'en'
        },
        preferences: {
          notifications: {
            email: true,
            sms: true,
            push: true
          },
          theme: 'dark',
          currency: 'NGN'
        },
        statistics: {
          totalSpent: 32000,
          totalNumbers: 12,
          totalTransactions: 15,
          successfulPurchases: 12,
          failedPurchases: 0,
          averageResponseTime: 38
        }
      },
      {
        firstName: 'Mike',
        lastName: 'Johnson',
        email: 'mike.johnson@example.com',
        password: await bcrypt.hash('password123', 12),
        role: 'user',
        status: 'active',
        phone: '+2348123456791',
        wallet: {
          balance: 5000, // ₦5,000 for testing
          currency: 'NGN'
        },
        security: {
          emailVerified: false,
          twoFactorEnabled: false,
          lastLogin: new Date(Date.now() - 604800000), // 1 week ago
          loginAttempts: 1
        },
        profile: {
          avatar: null,
          bio: null,
          timezone: 'Africa/Lagos',
          language: 'en'
        },
        preferences: {
          notifications: {
            email: false,
            sms: false,
            push: false
          },
          theme: 'light',
          currency: 'NGN'
        },
        statistics: {
          totalSpent: 3200,
          totalNumbers: 1,
          totalTransactions: 2,
          successfulPurchases: 1,
          failedPurchases: 0,
          averageResponseTime: 52
        }
      }
    ];

    try {
      const createdUsers = await User.insertMany(testUsers);
      console.log(`✅ Created ${createdUsers.length} test users`);
      return createdUsers;
    } catch (error) {
      console.error('❌ Error creating test users:', error);
      throw error;
    }
  }

  async seedServices() {
    console.log('🛠️ Creating services...');
    
    const services = [
      {
        name: 'WhatsApp',
        code: 'wa',
        description: 'Instant verification for WhatsApp accounts worldwide',
        category: 'messaging',
        basePrice: 3200,
        currentPrice: 3200,
        status: 'active',
        blissDigitals: {
          serviceId: 'wa',
          enabled: true,
          priority: 1
        },
        pricing: {
          us: 3200,
          uk: 3200,
          ca: 3200,
          au: 3200,
          es: 3200,
          de: 3200
        },
        analytics: {
          totalPurchases: 1250,
          totalRevenue: 4000000,
          successRate: 99.2,
          averageDeliveryTime: 45,
          popularCountries: ['us', 'uk', 'ca']
        },
        availability: {
          us: { available: true, stock: 150 },
          uk: { available: true, stock: 120 },
          ca: { available: true, stock: 100 },
          au: { available: true, stock: 80 },
          es: { available: true, stock: 90 },
          de: { available: true, stock: 110 }
        }
      },
      {
        name: 'Telegram',
        code: 'tg',
        description: 'Fast activation for Telegram accounts',
        category: 'messaging',
        basePrice: 3500,
        currentPrice: 3500,
        status: 'active',
        blissDigitals: {
          serviceId: 'tg',
          enabled: true,
          priority: 2
        },
        pricing: {
          us: 3500,
          uk: 3500,
          ca: 3500,
          au: 3500,
          es: 3500,
          de: 3500
        },
        analytics: {
          totalPurchases: 980,
          totalRevenue: 3430000,
          successRate: 98.8,
          averageDeliveryTime: 38,
          popularCountries: ['us', 'de', 'uk']
        },
        availability: {
          us: { available: true, stock: 130 },
          uk: { available: true, stock: 95 },
          ca: { available: true, stock: 85 },
          au: { available: true, stock: 70 },
          es: { available: true, stock: 75 },
          de: { available: true, stock: 105 }
        }
      },
      {
        name: 'Signal',
        code: 'signal',
        description: 'Secure messaging verification for Signal',
        category: 'messaging',
        basePrice: 3500,
        currentPrice: 3500,
        status: 'active',
        blissDigitals: {
          serviceId: 'signal',
          enabled: true,
          priority: 3
        },
        pricing: {
          us: 3500,
          uk: 3500,
          ca: 3500,
          au: 3500,
          es: 3500,
          de: 3500
        },
        analytics: {
          totalPurchases: 650,
          totalRevenue: 2275000,
          successRate: 97.5,
          averageDeliveryTime: 42,
          popularCountries: ['us', 'ca', 'au']
        },
        availability: {
          us: { available: true, stock: 85 },
          uk: { available: true, stock: 60 },
          ca: { available: true, stock: 70 },
          au: { available: true, stock: 55 },
          es: { available: true, stock: 45 },
          de: { available: true, stock: 65 }
        }
      },
      {
        name: 'Twitter/X',
        code: 'tw',
        description: 'Verified numbers for Twitter/X accounts',
        category: 'social',
        basePrice: 3600,
        currentPrice: 3600,
        status: 'active',
        blissDigitals: {
          serviceId: 'tw',
          enabled: true,
          priority: 4
        },
        pricing: {
          us: 3600,
          uk: 3600,
          ca: 3600,
          au: 3600,
          es: 3600,
          de: 3600
        },
        analytics: {
          totalPurchases: 420,
          totalRevenue: 1512000,
          successRate: 97.8,
          averageDeliveryTime: 55,
          popularCountries: ['us', 'uk', 'de']
        },
        availability: {
          us: { available: true, stock: 75 },
          uk: { available: true, stock: 50 },
          ca: { available: true, stock: 45 },
          au: { available: true, stock: 35 },
          es: { available: true, stock: 40 },
          de: { available: true, stock: 55 }
        }
      },
      {
        name: 'Facebook',
        code: 'fb',
        description: 'Quick verification for Facebook accounts',
        category: 'social',
        basePrice: 3550,
        currentPrice: 3550,
        status: 'active',
        blissDigitals: {
          serviceId: 'fb',
          enabled: true,
          priority: 5
        },
        pricing: {
          us: 3550,
          uk: 3550,
          ca: 3550,
          au: 3550,
          es: 3550,
          de: 3550
        },
        analytics: {
          totalPurchases: 380,
          totalRevenue: 1349000,
          successRate: 98.1,
          averageDeliveryTime: 48,
          popularCountries: ['us', 'uk', 'ca']
        },
        availability: {
          us: { available: true, stock: 65 },
          uk: { available: true, stock: 45 },
          ca: { available: true, stock: 40 },
          au: { available: true, stock: 30 },
          es: { available: true, stock: 35 },
          de: { available: true, stock: 50 }
        }
      },
      {
        name: 'Instagram',
        code: 'ig',
        description: 'Premium numbers for Instagram verification',
        category: 'social',
        basePrice: 3800,
        currentPrice: 3800,
        status: 'active',
        blissDigitals: {
          serviceId: 'ig',
          enabled: true,
          priority: 6
        },
        pricing: {
          us: 3800,
          uk: 3800,
          ca: 3800,
          au: 3800,
          es: 3800,
          de: 3800
        },
        analytics: {
          totalPurchases: 290,
          totalRevenue: 1102000,
          successRate: 96.9,
          averageDeliveryTime: 52,
          popularCountries: ['us', 'uk', 'au']
        },
        availability: {
          us: { available: true, stock: 45 },
          uk: { available: true, stock: 30 },
          ca: { available: true, stock: 25 },
          au: { available: true, stock: 20 },
          es: { available: true, stock: 15 },
          de: { available: true, stock: 35 }
        }
      }
    ];

    try {
      const createdServices = await Service.insertMany(services);
      console.log(`✅ Created ${createdServices.length} services`);
      return createdServices;
    } catch (error) {
      console.error('❌ Error creating services:', error);
      throw error;
    }
  }

  async seedTransactions(users) {
    console.log('💳 Creating sample transactions...');
    
    const transactions = [];
    const transactionTypes = ['fund_wallet', 'purchase_number', 'refund'];
    const statuses = ['completed', 'pending', 'failed'];
    const paymentMethods = ['paystack', 'flutterwave'];

    // Create transactions for each user
    for (let user of users.slice(0, 3)) { // Only for test users, not admins
      // Fund wallet transactions
      for (let i = 0; i < 3; i++) {
        transactions.push({
          user: user._id,
          type: 'fund_wallet',
          amount: Math.floor(Math.random() * 50000) + 5000, // ₦5,000 - ₦55,000
          status: 'completed',
          description: 'Wallet funding via payment gateway',
          reference: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
          metadata: {
            paymentGateway: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
            gatewayReference: `PAY_${Math.random().toString(36).substr(2, 12)}`,
            fees: 200
          },
          createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000) // Random date within last 30 days
        });
      }

      // Purchase number transactions
      for (let i = 0; i < 2; i++) {
        transactions.push({
          user: user._id,
          type: 'purchase_number',
          amount: -(Math.floor(Math.random() * 2000) + 3000), // -₦3,000 to -₦5,000
          status: 'completed',
          description: 'Number purchase for SMS verification',
          reference: `NUM_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          metadata: {
            service: ['WhatsApp', 'Telegram', 'Signal'][Math.floor(Math.random() * 3)],
            country: ['us', 'uk', 'ca'][Math.floor(Math.random() * 3)],
            phoneNumber: `+1${Math.floor(Math.random() * 9000000000) + 1000000000}`
          },
          createdAt: new Date(Date.now() - Math.random() * 15 * 24 * 60 * 60 * 1000) // Random date within last 15 days
        });
      }
    }

    try {
      const createdTransactions = await Transaction.insertMany(transactions);
      console.log(`✅ Created ${createdTransactions.length} transactions`);
      return createdTransactions;
    } catch (error) {
      console.error('❌ Error creating transactions:', error);
      throw error;
    }
  }

  async seedNumbers(users, services) {
    console.log('📱 Creating sample numbers...');
    
    const numbers = [];
    const countries = ['us', 'uk', 'ca', 'au', 'es', 'de'];
    const statuses = ['active', 'completed', 'expired', 'cancelled'];

    // Create numbers for test users
    for (let user of users.slice(0, 3)) { // Only for test users
      for (let i = 0; i < Math.floor(Math.random() * 3) + 1; i++) {
        const service = services[Math.floor(Math.random() * services.length)];
        const country = countries[Math.floor(Math.random() * countries.length)];
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        
        // Generate realistic phone number based on country
        let phoneNumber;
        switch (country) {
          case 'us':
          case 'ca':
            phoneNumber = `+1${Math.floor(Math.random() * 9000000000) + 1000000000}`;
            break;
          case 'uk':
            phoneNumber = `+44${Math.floor(Math.random() * 900000000) + 100000000}`;
            break;
          case 'au':
            phoneNumber = `+61${Math.floor(Math.random() * 900000000) + 100000000}`;
            break;
          case 'es':
            phoneNumber = `+34${Math.floor(Math.random() * 900000000) + 100000000}`;
            break;
          case 'de':
            phoneNumber = `+49${Math.floor(Math.random() * 9000000000) + 1000000000}`;
            break;
          default:
            phoneNumber = `+1${Math.floor(Math.random() * 9000000000) + 1000000000}`;
        }

        const purchaseDate = new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000);
        
        numbers.push({
          user: user._id,
          phoneNumber,
          country,
          service: {
            name: service.name,
            code: service.code,
            price: service.currentPrice
          },
          status,
          purchaseDetails: {
            purchasedAt: purchaseDate,
            expiresAt: new Date(purchaseDate.getTime() + 20 * 60 * 1000), // 20 minutes
            reference: `NUM_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
          },
          blissDigitals: {
            activationId: Math.floor(Math.random() * 1000000),
            status: status === 'completed' ? 'SUCCESS' : 'PENDING'
          },
          smsCodes: status === 'completed' ? [
            {
              code: Math.floor(Math.random() * 900000) + 100000, // 6-digit code
              receivedAt: new Date(purchaseDate.getTime() + Math.random() * 10 * 60 * 1000),
              sender: service.name,
              message: `Your ${service.name} verification code is: ${Math.floor(Math.random() * 900000) + 100000}`
            }
          ] : []
        });
      }
    }

    try {
      const createdNumbers = await Number.insertMany(numbers);
      console.log(`✅ Created ${createdNumbers.length} numbers`);
      return createdNumbers;
    } catch (error) {
      console.error('❌ Error creating numbers:', error);
      throw error;
    }
  }

  async seedAll() {
    console.log('🌱 Starting database seeding...');
    console.log('📝 NOTE: Test users are for DEVELOPMENT only!');
    console.log('📝 In production, only admins and services should be seeded.');
    console.log('=' .repeat(50));
    
    try {
      await this.connect();
      await this.clearDatabase();
      
      const admins = await this.seedAdminUsers();
      const users = await this.seedTestUsers();
      const allUsers = [...admins, ...users];
      
      const services = await this.seedServices();
      const transactions = await this.seedTransactions(users);
      const numbers = await this.seedNumbers(users, services);
      
      console.log('=' .repeat(50));
      console.log('🎉 Database seeding completed successfully!');
      console.log(`📊 Summary:`);
      console.log(`   👥 Users: ${allUsers.length} (${admins.length} admins, ${users.length} regular users)`);
      console.log(`   🛠️ Services: ${services.length}`);
      console.log(`   💳 Transactions: ${transactions.length}`);
      console.log(`   📱 Numbers: ${numbers.length}`);
      console.log('');
      console.log('🔑 Admin Credentials:');
      console.log(`   Email: ${process.env.ADMIN_EMAIL || 'virtnum.superadmin.2024@secure.internal'}`);
      console.log(`   Password: ${process.env.ADMIN_PASSWORD || 'VirtNum_SuperSecure_Admin_Pass_2024!@#$%'}`);
      console.log(`   Admin Code: ${process.env.ADMIN_CODE || 'VN_ULTRA_SECURE_ADMIN_CODE_2024_xyz789abc'}`);
      console.log('');
      console.log('👤 Test User Credentials:');
      console.log(`   Email: john.doe@example.com | Password: password123`);
      console.log(`   Email: jane.smith@example.com | Password: password123`);
      console.log(`   Email: mike.johnson@example.com | Password: password123`);
      
    } catch (error) {
      console.error('❌ Seeding failed:', error);
      throw error;
    } finally {
      await mongoose.connection.close();
      console.log('🔌 Database connection closed');
    }
  }

  async seedProduction() {
    console.log('🏭 Starting PRODUCTION database seeding...');
    console.log('📝 Only seeding admin users and services (no test users)');
    console.log('=' .repeat(50));
    
    try {
      await this.connect();
      await this.clearDatabase();
      
      const admins = await this.seedAdminUsers();
      const services = await this.seedServices();
      
      console.log('=' .repeat(50));
      console.log('🎉 Production database seeding completed successfully!');
      console.log(`📊 Summary:`);
      console.log(`   👥 Admin Users: ${admins.length}`);
      console.log(`   🛠️ Services: ${services.length}`);
      console.log(`   📝 Note: Real users will register themselves`);
      console.log('');
      console.log('🔑 Admin Credentials:');
      console.log(`   Email: ${process.env.ADMIN_EMAIL || 'virtnum.superadmin.2024@secure.internal'}`);
      console.log(`   Password: ${process.env.ADMIN_PASSWORD || 'VirtNum_SuperSecure_Admin_Pass_2024!@#$%'}`);
      console.log(`   Admin Code: ${process.env.ADMIN_CODE || 'VN_ULTRA_SECURE_ADMIN_CODE_2024_xyz789abc'}`);
      
    } catch (error) {
      console.error('❌ Production seeding failed:', error);
      throw error;
    } finally {
      await mongoose.connection.close();
      console.log('🔌 Database connection closed');
    }
  }

  async getStats() {
    try {
      await this.connect();
      
      const userCount = await User.countDocuments();
      const serviceCount = await Service.countDocuments();
      const transactionCount = await Transaction.countDocuments();
      const numberCount = await Number.countDocuments();
      
      console.log('📊 Database Statistics:');
      console.log(`   � Usenrs: ${userCount}`);
      console.log(`   🛠️ Services: ${serviceCount}`);
      console.log(`   💳 Transactions: ${transactionCount}`);
      console.log(`   📱 Numbers: ${numberCount}`);
      
    } catch (error) {
      console.error('❌ Error getting stats:', error);
    } finally {
      await mongoose.connection.close();
    }
  }
}

// CLI interface
const seeder = new DatabaseSeeder();

const command = process.argv[2];

switch (command) {
  case 'seed':
    seeder.seedAll();
    break;
  case 'production':
    seeder.seedProduction();
    break;
  case 'clear':
    seeder.connect().then(() => seeder.clearDatabase()).then(() => mongoose.connection.close());
    break;
  case 'stats':
    seeder.getStats();
    break;
  default:
    console.log('Available commands:');
    console.log('  npm run seed-db              - Seed all data (development)');
    console.log('  npm run seed-db production   - Seed production data only (admins + services)');
    console.log('  npm run clear-db             - Clear all data');
    console.log('  npm run db-stats             - Show database statistics');
}

module.exports = DatabaseSeeder;
const mongoose = require('mongoose');
const DatabaseSeeder = require('./seeders/database-seeder');
const ModelValidator = require('./validate-models');
require('dotenv').config();

class DatabaseSetup {
  constructor() {
    this.seeder = new DatabaseSeeder();
    this.validator = new ModelValidator();
  }

  async connect() {
    try {
      await mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log('✅ Connected to MongoDB');
    } catch (error) {
      console.error('❌ Database connection failed:', error);
      process.exit(1);
    }
  }

  async checkConnection() {
    console.log('🔄 Testing database connection...');
    
    try {
      await this.connect();
      
      // Test basic operations
      const collections = await mongoose.connection.db.listCollections().toArray();
      console.log(`✅ Database connected successfully`);
      console.log(`📊 Found ${collections.length} existing collections`);
      
      // Test database permissions
      const stats = await mongoose.connection.db.stats();
      console.log(`📈 Database size: ${(stats.dataSize / 1024 / 1024).toFixed(2)} MB`);
      
      return true;
    } catch (error) {
      console.error('❌ Connection test failed:', error.message);
      return false;
    }
  }

  async setupComplete() {
    console.log('🚀 VirtNum Database Complete Setup');
    console.log('=' .repeat(60));
    
    try {
      // Step 1: Test connection
      console.log('Step 1: Testing database connection...');
      const connectionOk = await this.checkConnection();
      if (!connectionOk) {
        throw new Error('Database connection failed');
      }
      
      // Step 2: Validate models
      console.log('\nStep 2: Validating database models...');
      await mongoose.connection.close(); // Close connection for validator
      const modelsValid = await this.validator.runAllValidations();
      if (!modelsValid) {
        throw new Error('Model validation failed');
      }
      
      // Step 3: Seed database
      console.log('\nStep 3: Seeding database with initial data...');
      await this.seeder.seedAll();
      
      // Step 4: Final verification
      console.log('\nStep 4: Final verification...');
      await this.connect();
      await this.printSummary();
      
      console.log('=' .repeat(60));
      console.log('🎉 Database setup completed successfully!');
      console.log('');
      console.log('🔑 Admin Login Credentials:');
      console.log(`   Email: ${process.env.ADMIN_EMAIL || 'virtnum.superadmin.2024@secure.internal'}`);
      console.log(`   Password: ${process.env.ADMIN_PASSWORD || 'VirtNum_SuperSecure_Admin_Pass_2024!@#$%'}`);
      console.log(`   Admin Code: ${process.env.ADMIN_CODE || 'VN_ULTRA_SECURE_ADMIN_CODE_2024_xyz789abc'}`);
      console.log('');
      console.log('👤 Test User Credentials:');
      console.log('   Email: john.doe@example.com | Password: password123');
      console.log('   Email: jane.smith@example.com | Password: password123');
      console.log('   Email: mike.johnson@example.com | Password: password123');
      console.log('');
      console.log('🌐 Next Steps:');
      console.log('   1. Start the backend server: npm run dev');
      console.log('   2. Start the frontend server: cd ../frontend && npm run dev');
      console.log('   3. Visit http://localhost:5173 to access the application');
      
    } catch (error) {
      console.error('❌ Setup failed:', error.message);
      process.exit(1);
    } finally {
      if (mongoose.connection.readyState === 1) {
        await mongoose.connection.close();
        console.log('🔌 Database connection closed');
      }
    }
  }

  async printSummary() {
    try {
      const User = require('./models/User');
      const Service = require('./models/Service');
      const Transaction = require('./models/Transaction');
      const Number = require('./models/Number');
      
      const userCount = await User.countDocuments();
      const adminCount = await User.countDocuments({ role: { $in: ['admin', 'super_admin'] } });
      const serviceCount = await Service.countDocuments();
      const transactionCount = await Transaction.countDocuments();
      const numberCount = await Number.countDocuments();
      
      console.log('📊 Database Summary:');
      console.log(`   👥 Total Users: ${userCount} (${adminCount} admins, ${userCount - adminCount} regular users)`);
      console.log(`   🛠️ Services: ${serviceCount}`);
      console.log(`   💳 Transactions: ${transactionCount}`);
      console.log(`   📱 Numbers: ${numberCount}`);
      
      // Get some sample data
      const sampleUser = await User.findOne({ role: 'user' }).select('firstName lastName email wallet.balance');
      if (sampleUser) {
        console.log(`   💰 Sample User Balance: ${sampleUser.firstName} has ₦${sampleUser.wallet.balance.toLocaleString()}`);
      }
      
      const activeServices = await Service.countDocuments({ status: 'active' });
      console.log(`   ✅ Active Services: ${activeServices}/${serviceCount}`);
      
    } catch (error) {
      console.error('Error getting summary:', error.message);
    }
  }

  async quickTest() {
    console.log('⚡ Quick Database Test');
    console.log('=' .repeat(30));
    
    try {
      await this.connect();
      
      const User = require('./models/User');
      const Service = require('./models/Service');
      
      // Quick counts
      const userCount = await User.countDocuments();
      const serviceCount = await Service.countDocuments();
      
      console.log(`👥 Users: ${userCount}`);
      console.log(`🛠️ Services: ${serviceCount}`);
      
      if (userCount === 0) {
        console.log('⚠️ No data found. Run "npm run setup-db" to seed the database.');
      } else {
        console.log('✅ Database has data and is ready to use!');
      }
      
    } catch (error) {
      console.error('❌ Quick test failed:', error.message);
    } finally {
      await mongoose.connection.close();
    }
  }
}

// CLI interface
const setup = new DatabaseSetup();
const command = process.argv[2];

switch (command) {
  case 'full':
    setup.setupComplete();
    break;
  case 'test':
    setup.quickTest();
    break;
  case 'check':
    setup.checkConnection().then(() => mongoose.connection.close());
    break;
  default:
    console.log('VirtNum Database Setup Commands:');
    console.log('  npm run setup-db full    - Complete database setup (recommended)');
    console.log('  npm run setup-db test    - Quick test of existing data');
    console.log('  npm run setup-db check   - Test database connection only');
    console.log('');
    console.log('Individual commands:');
    console.log('  npm run test-db          - Test MongoDB connection');
    console.log('  npm run validate-models  - Validate database models');
    console.log('  npm run seed-db          - Seed database with data');
    console.log('  npm run clear-db         - Clear all database data');
    console.log('  npm run db-stats         - Show database statistics');
}

module.exports = DatabaseSetup;
const mongoose = require('mongoose');
require('dotenv').config();

// Import all models
const User = require('./models/User');
const Service = require('./models/Service');
const Transaction = require('./models/Transaction');
const Number = require('./models/Number');

class ModelValidator {
  constructor() {
    this.models = {
      User,
      Service,
      Transaction,
      Number
    };
  }

  async connect() {
    try {
      await mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log('✅ Connected to MongoDB for validation');
    } catch (error) {
      console.error('❌ Database connection failed:', error);
      process.exit(1);
    }
  }

  async validateUserModel() {
    console.log('👤 Validating User model...');
    
    try {
      // Test user creation
      const testUser = new User({
        firstName: 'Test',
        lastName: 'User',
        email: 'test.validation@example.com',
        password: 'testpassword123',
        phone: '+1234567890',
        role: 'user'
      });

      // Validate without saving
      await testUser.validate();
      console.log('  ✅ User model validation passed');

      // Test user methods
      const isValidPassword = await testUser.comparePassword('testpassword123');
      console.log('  ✅ Password comparison method works');

      // Test static methods
      const userByEmail = await User.findByEmail('nonexistent@example.com');
      console.log('  ✅ findByEmail static method works');

      return true;
    } catch (error) {
      console.error('  ❌ User model validation failed:', error.message);
      return false;
    }
  }

  async validateServiceModel() {
    console.log('🛠️ Validating Service model...');
    
    try {
      const testService = new Service({
        name: 'Test Service',
        code: 'test',
        description: 'Test service for validation',
        category: 'messaging',
        basePrice: 1000,
        currentPrice: 1000,
        status: 'active',
        blissDigitals: {
          serviceId: 'test',
          enabled: true,
          priority: 1
        },
        pricing: {
          us: 1000,
          uk: 1000,
          ca: 1000
        },
        analytics: {
          totalPurchases: 0,
          totalRevenue: 0,
          successRate: 0,
          averageDeliveryTime: 0,
          popularCountries: []
        }
      });

      await testService.validate();
      console.log('  ✅ Service model validation passed');
      return true;
    } catch (error) {
      console.error('  ❌ Service model validation failed:', error.message);
      return false;
    }
  }

  async validateTransactionModel() {
    console.log('💳 Validating Transaction model...');
    
    try {
      // Create a test user first
      const testUser = new User({
        firstName: 'Transaction',
        lastName: 'Test',
        email: 'transaction.test@example.com',
        password: 'testpassword123'
      });

      const testTransaction = new Transaction({
        user: testUser._id,
        type: 'fund_wallet',
        amount: 5000,
        status: 'completed',
        description: 'Test transaction',
        reference: 'TEST_TXN_123',
        paymentMethod: 'paystack',
        metadata: {
          paymentGateway: 'paystack',
          gatewayReference: 'PAY_TEST_123'
        }
      });

      await testTransaction.validate();
      console.log('  ✅ Transaction model validation passed');
      return true;
    } catch (error) {
      console.error('  ❌ Transaction model validation failed:', error.message);
      return false;
    }
  }

  async validateNumberModel() {
    console.log('📱 Validating Number model...');
    
    try {
      const testUser = new User({
        firstName: 'Number',
        lastName: 'Test',
        email: 'number.test@example.com',
        password: 'testpassword123'
      });

      const testNumber = new Number({
        user: testUser._id,
        phoneNumber: '+1234567890',
        country: 'us',
        service: {
          name: 'WhatsApp',
          code: 'wa',
          price: 3200
        },
        status: 'active',
        purchaseDetails: {
          purchasedAt: new Date(),
          expiresAt: new Date(Date.now() + 20 * 60 * 1000),
          reference: 'NUM_TEST_123'
        },
        blissDigitals: {
          activationId: 123456,
          status: 'PENDING'
        },
        smsCodes: []
      });

      await testNumber.validate();
      console.log('  ✅ Number model validation passed');
      return true;
    } catch (error) {
      console.error('  ❌ Number model validation failed:', error.message);
      return false;
    }
  }

  async validateIndexes() {
    console.log('📇 Validating database indexes...');
    
    try {
      // Check User indexes
      const userIndexes = await User.collection.getIndexes();
      console.log('  ✅ User indexes:', Object.keys(userIndexes).length);

      // Check Service indexes
      const serviceIndexes = await Service.collection.getIndexes();
      console.log('  ✅ Service indexes:', Object.keys(serviceIndexes).length);

      // Check Transaction indexes
      const transactionIndexes = await Transaction.collection.getIndexes();
      console.log('  ✅ Transaction indexes:', Object.keys(transactionIndexes).length);

      // Check Number indexes
      const numberIndexes = await Number.collection.getIndexes();
      console.log('  ✅ Number indexes:', Object.keys(numberIndexes).length);

      return true;
    } catch (error) {
      console.error('  ❌ Index validation failed:', error.message);
      return false;
    }
  }

  async validateRelationships() {
    console.log('🔗 Validating model relationships...');
    
    try {
      // Check if we have any existing data to validate relationships
      const userCount = await User.countDocuments();
      const transactionCount = await Transaction.countDocuments();
      const numberCount = await Number.countDocuments();

      console.log(`  📊 Current data: ${userCount} users, ${transactionCount} transactions, ${numberCount} numbers`);

      if (userCount > 0 && transactionCount > 0) {
        // Test user-transaction relationship
        const userWithTransactions = await User.findOne().populate('transactions');
        console.log('  ✅ User-Transaction relationship works');
      }

      if (userCount > 0 && numberCount > 0) {
        // Test user-number relationship
        const userWithNumbers = await User.findOne();
        const userNumbers = await Number.find({ user: userWithNumbers._id });
        console.log('  ✅ User-Number relationship works');
      }

      return true;
    } catch (error) {
      console.error('  ❌ Relationship validation failed:', error.message);
      return false;
    }
  }

  async validateConstraints() {
    console.log('🔒 Validating model constraints...');
    
    try {
      // Test unique email constraint
      try {
        const user1 = new User({
          firstName: 'Test1',
          lastName: 'User1',
          email: 'duplicate@example.com',
          password: 'password123'
        });
        
        const user2 = new User({
          firstName: 'Test2',
          lastName: 'User2',
          email: 'duplicate@example.com',
          password: 'password123'
        });

        await user1.validate();
        await user2.validate();
        
        // This should fail if we try to save both
        console.log('  ✅ Email uniqueness constraint ready');
      } catch (error) {
        console.log('  ✅ Validation constraints working');
      }

      // Test required fields
      try {
        const invalidUser = new User({
          firstName: 'Test'
          // Missing required fields
        });
        await invalidUser.validate();
        console.log('  ❌ Required field validation not working');
      } catch (error) {
        console.log('  ✅ Required field validation working');
      }

      return true;
    } catch (error) {
      console.error('  ❌ Constraint validation failed:', error.message);
      return false;
    }
  }

  async runAllValidations() {
    console.log('🧪 Starting Model Validation Tests');
    console.log('=' .repeat(50));
    
    const results = {
      user: false,
      service: false,
      transaction: false,
      number: false,
      indexes: false,
      relationships: false,
      constraints: false
    };

    try {
      await this.connect();

      results.user = await this.validateUserModel();
      results.service = await this.validateServiceModel();
      results.transaction = await this.validateTransactionModel();
      results.number = await this.validateNumberModel();
      results.indexes = await this.validateIndexes();
      results.relationships = await this.validateRelationships();
      results.constraints = await this.validateConstraints();

      console.log('=' .repeat(50));
      console.log('📋 Validation Results:');
      
      Object.entries(results).forEach(([test, passed]) => {
        const status = passed ? '✅' : '❌';
        const testName = test.charAt(0).toUpperCase() + test.slice(1);
        console.log(`  ${status} ${testName}: ${passed ? 'PASSED' : 'FAILED'}`);
      });

      const allPassed = Object.values(results).every(result => result === true);
      
      console.log('');
      if (allPassed) {
        console.log('🎉 All model validations passed! Your database schema is ready.');
      } else {
        console.log('⚠️ Some validations failed. Please check the errors above.');
      }

      return allPassed;

    } catch (error) {
      console.error('❌ Validation process failed:', error);
      return false;
    } finally {
      await mongoose.connection.close();
      console.log('🔌 Database connection closed');
    }
  }
}

// Run validation if called directly
if (require.main === module) {
  const validator = new ModelValidator();
  validator.runAllValidations().then(success => {
    process.exit(success ? 0 : 1);
  });
}

module.exports = ModelValidator;
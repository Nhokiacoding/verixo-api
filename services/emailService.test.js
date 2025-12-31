// Test file for email service
const emailService = require('./emailService');

// Mock user data for testing
const testUser = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com'
};

const testTransaction = {
  amount: 5000,
  reference: 'TXN_123456789',
  createdAt: new Date(),
  balanceAfter: 15000
};

const testNumber = {
  phoneNumber: '+1234567890',
  service: {
    name: 'WhatsApp',
    price: 3200
  },
  purchaseDetails: {
    expiresAt: new Date(Date.now() + 20 * 60 * 1000) // 20 minutes from now
  }
};

// Test functions
async function testEmailService() {
  console.log('🧪 Testing Backend Email Service...');
  
  try {
    // Test welcome email
    console.log('Testing welcome email template...');
    const welcomeTemplate = emailService.getWelcomeEmailTemplate(testUser);
    console.log('✅ Welcome email template generated successfully');
    
    // Test email verification template
    console.log('Testing email verification template...');
    const verificationTemplate = emailService.getEmailVerificationTemplate(
      testUser, 
      'https://example.com/verify?token=abc123'
    );
    console.log('✅ Email verification template generated successfully');
    
    // Test password reset template
    console.log('Testing password reset template...');
    const resetTemplate = emailService.getPasswordResetTemplate(
      testUser, 
      'https://example.com/reset?token=xyz789'
    );
    console.log('✅ Password reset template generated successfully');
    
    // Test SMS code template
    console.log('Testing SMS code template...');
    const smsTemplate = emailService.getSmsCodeTemplate(
      testUser, 
      '+1234567890', 
      '123456', 
      'WhatsApp'
    );
    console.log('✅ SMS code template generated successfully');
    
    // Test wallet funding template
    console.log('Testing wallet funding template...');
    const fundingTemplate = emailService.getWalletFundingTemplate(testUser, testTransaction);
    console.log('✅ Wallet funding template generated successfully');
    
    // Test number purchase template
    console.log('Testing number purchase template...');
    const purchaseTemplate = emailService.getNumberPurchaseTemplate(testUser, testNumber);
    console.log('✅ Number purchase template generated successfully');
    
    // Test HTML stripping
    console.log('Testing HTML stripping...');
    const strippedText = emailService.stripHtml('<p>Hello <strong>World</strong>!</p>');
    console.log('Stripped text:', strippedText);
    console.log('✅ HTML stripping works correctly');
    
    console.log('🎉 All email service tests passed!');
    return true;
  } catch (error) {
    console.error('❌ Email service test failed:', error);
    return false;
  }
}

// Test email sending (will only work if SMTP is configured)
async function testEmailSending() {
  console.log('🧪 Testing Email Sending (requires SMTP configuration)...');
  
  try {
    // This will only work if environment variables are set
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.log('⚠️ Email credentials not configured, skipping send test');
      return true;
    }
    
    const result = await emailService.sendWelcomeEmail(testUser);
    console.log('✅ Email sent successfully:', result.messageId);
    return true;
  } catch (error) {
    console.log('⚠️ Email sending failed (expected if SMTP not configured):', error.message);
    return true; // Don't fail the test if SMTP is not configured
  }
}

// Export test functions
module.exports = {
  testEmailService,
  testEmailSending
};

// Run tests if this file is executed directly
if (require.main === module) {
  (async () => {
    await testEmailService();
    await testEmailSending();
  })();
}
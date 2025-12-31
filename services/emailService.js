const nodemailer = require('nodemailer');
const { AppError } = require('../middleware/errorHandler');

class EmailService {
  constructor() {
    this.transporter = null;
    this.initialize();
  }

  /**
   * Initialize email transporter
   */
  initialize() {
    try {
      // Check if email configuration is provided
      if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || 
          process.env.EMAIL_USER === 'your_email@gmail.com') {
        console.warn('⚠️  Email service not configured. Please set EMAIL_USER and EMAIL_PASS in .env file');
        return;
      }

      this.transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.EMAIL_PORT) || 587,
        secure: false, // true for 465, false for other ports
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        },
        tls: {
          rejectUnauthorized: false
        }
      });

      // Verify connection configuration
      this.transporter.verify((error) => {
        if (error) {
          console.error('❌ Email service configuration error:', error);
        } else {
          console.log('✅ Email service is ready to send messages');
        }
      });
    } catch (error) {
      console.error('❌ Failed to initialize email service:', error);
    }
  }

  /**
   * Send email
   */
  async sendEmail(to, subject, html, text = null) {
    if (!this.transporter) {
      console.warn('⚠️  Email service not configured - email not sent');
      return { messageId: 'mock-email-id' }; // Return mock response for development
    }

    try {
      const mailOptions = {
        from: `"Verixo" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
        to: to,
        subject: subject,
        html: html,
        text: text || this.stripHtml(html)
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Email sent successfully:', info.messageId);
      return info;
    } catch (error) {
      console.error('❌ Failed to send email:', error);
      throw new AppError('Failed to send email', 500);
    }
  }

  /**
   * Send welcome email to new users
   */
  async sendWelcomeEmail(user) {
    const subject = 'Welcome to VirtNum - Your Virtual Number Platform';
    const html = this.getWelcomeEmailTemplate(user);
    
    return this.sendEmail(user.email, subject, html);
  }

  /**
   * Send email verification
   */
  async sendEmailVerification(user, verificationToken) {
    const subject = 'Verify Your Email Address - VirtNum';
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`;
    const html = this.getEmailVerificationTemplate(user, verificationUrl);
    
    return this.sendEmail(user.email, subject, html);
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(user, resetToken) {
    const subject = 'Reset Your Password - VirtNum';
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    const html = this.getPasswordResetTemplate(user, resetUrl);
    
    return this.sendEmail(user.email, subject, html);
  }

  /**
   * Send SMS code notification
   */
  async sendSmsCodeNotification(user, number, code, service) {
    const subject = `SMS Code Received - ${service}`;
    const html = this.getSmsCodeTemplate(user, number, code, service);
    
    return this.sendEmail(user.email, subject, html);
  }

  /**
   * Send wallet funding confirmation
   */
  async sendWalletFundingConfirmation(user, transaction) {
    const subject = 'Wallet Funded Successfully - VirtNum';
    const html = this.getWalletFundingTemplate(user, transaction);
    
    return this.sendEmail(user.email, subject, html);
  }

  /**
   * Send number purchase confirmation
   */
  async sendNumberPurchaseConfirmation(user, number) {
    const subject = `Number Purchased - ${number.service.name}`;
    const html = this.getNumberPurchaseTemplate(user, number);
    
    return this.sendEmail(user.email, subject, html);
  }

  /**
   * Get welcome email template
   */
  getWelcomeEmailTemplate(user) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Verixo</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4F46E5; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .button { display: inline-block; background: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 10px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to Verixo!</h1>
          </div>
          <div class="content">
            <h2>Hello ${user.firstName}!</h2>
            <p>Welcome to Verixo, your trusted platform for virtual phone numbers and SMS verification services.</p>
            
            <p>With Verixo, you can:</p>
            <ul>
              <li>Purchase virtual numbers from the USA</li>
              <li>Receive SMS codes for popular services</li>
              <li>Manage your numbers and codes easily</li>
              <li>Fund your wallet securely</li>
            </ul>
            
            <p>To get started, simply fund your wallet and purchase your first virtual number!</p>
            
            <a href="${process.env.FRONTEND_URL}/dashboard" class="button">Go to Dashboard</a>
            
            <p>If you have any questions, feel free to contact our support team.</p>
            
            <p>Best regards,<br>The VirtNum Team</p>
          </div>
          <div class="footer">
            <p>&copy; 2025 Verixo. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Get email verification template
   */
  getEmailVerificationTemplate(user, verificationUrl) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verify Your Email</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #10B981; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .button { display: inline-block; background: #10B981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 10px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Verify Your Email</h1>
          </div>
          <div class="content">
            <h2>Hello ${user.firstName}!</h2>
            <p>Thank you for signing up with VirtNum. To complete your registration, please verify your email address by clicking the button below:</p>
            
            <a href="${verificationUrl}" class="button">Verify Email Address</a>
            
            <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
            <p><a href="${verificationUrl}">${verificationUrl}</a></p>
            
            <p>This verification link will expire in 24 hours.</p>
            
            <p>If you didn't create an account with Verixo, please ignore this email.</p>
            
            <p>Best regards,<br>The VirtNum Team</p>
          </div>
          <div class="footer">
            <p>&copy; 2025 Verixo. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Get password reset template
   */
  getPasswordResetTemplate(user, resetUrl) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Reset Your Password</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #EF4444; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .button { display: inline-block; background: #EF4444; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; margin: 10px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Reset Your Password</h1>
          </div>
          <div class="content">
            <h2>Hello ${user.firstName}!</h2>
            <p>We received a request to reset your password for your VirtNum account. Click the button below to reset your password:</p>
            
            <a href="${resetUrl}" class="button">Reset Password</a>
            
            <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
            <p><a href="${resetUrl}">${resetUrl}</a></p>
            
            <p>This password reset link will expire in 1 hour.</p>
            
            <p>If you didn't request a password reset, please ignore this email. Your password will remain unchanged.</p>
            
            <p>Best regards,<br>The VirtNum Team</p>
          </div>
          <div class="footer">
            <p>&copy; 2025 Verixo. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Get SMS code notification template
   */
  getSmsCodeTemplate(user, number, code, service) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>SMS Code Received</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #10B981; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .code { background: #fff; border: 2px solid #10B981; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; margin: 20px 0; border-radius: 5px; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>SMS Code Received!</h1>
          </div>
          <div class="content">
            <h2>Hello ${user.firstName}!</h2>
            <p>Great news! We've received an SMS verification code for your ${service} number.</p>
            
            <p><strong>Phone Number:</strong> ${number}</p>
            <p><strong>Service:</strong> ${service}</p>
            
            <div class="code">
              ${code}
            </div>
            
            <p>Use this code to complete your verification process. Please note that this code may expire soon, so use it as quickly as possible.</p>
            
            <p>You can also view this code in your VirtNum dashboard.</p>
            
            <p>Best regards,<br>The VirtNum Team</p>
          </div>
          <div class="footer">
            <p>&copy; 2025 VirtNum. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Get wallet funding template
   */
  getWalletFundingTemplate(user, transaction) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Wallet Funded Successfully</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #10B981; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .amount { background: #fff; border: 2px solid #10B981; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; margin: 20px 0; border-radius: 5px; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Wallet Funded Successfully!</h1>
          </div>
          <div class="content">
            <h2>Hello ${user.firstName}!</h2>
            <p>Your VirtNum wallet has been successfully funded!</p>
            
            <div class="amount">
              ₦${transaction.amount.toLocaleString()}
            </div>
            
            <p><strong>Transaction Details:</strong></p>
            <ul>
              <li>Amount: ₦${transaction.amount.toLocaleString()}</li>
              <li>Reference: ${transaction.reference}</li>
              <li>Date: ${new Date(transaction.createdAt).toLocaleString()}</li>
              <li>New Balance: ₦${transaction.balanceAfter.toLocaleString()}</li>
            </ul>
            
            <p>You can now use your wallet balance to purchase virtual numbers and receive SMS codes.</p>
            
            <p>Thank you for using VirtNum!</p>
            
            <p>Best regards,<br>The VirtNum Team</p>
          </div>
          <div class="footer">
            <p>&copy; 2025 VirtNum. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Get number purchase template
   */
  getNumberPurchaseTemplate(user, number) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Number Purchased Successfully</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4F46E5; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .number { background: #fff; border: 2px solid #4F46E5; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; margin: 20px 0; border-radius: 5px; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Number Purchased Successfully!</h1>
          </div>
          <div class="content">
            <h2>Hello ${user.firstName}!</h2>
            <p>Your virtual number has been purchased successfully and is ready to receive SMS codes!</p>
            
            <div class="number">
              ${number.phoneNumber}
            </div>
            
            <p><strong>Purchase Details:</strong></p>
            <ul>
              <li>Service: ${number.service.name}</li>
              <li>Phone Number: ${number.phoneNumber}</li>
              <li>Price: ₦${number.service.price}</li>
              <li>Expires: ${new Date(number.purchaseDetails.expiresAt).toLocaleString()}</li>
            </ul>
            
            <p>Your number will remain active for 20 minutes. Any SMS codes received will be displayed in your dashboard.</p>
            
            <p>You can monitor your number and view received codes in your VirtNum dashboard.</p>
            
            <p>Best regards,<br>The VirtNum Team</p>
          </div>
          <div class="footer">
            <p>&copy; 2025 VirtNum. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Strip HTML tags from text
   */
  stripHtml(html) {
    return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  }
}

// Create singleton instance
const emailService = new EmailService();

module.exports = emailService;
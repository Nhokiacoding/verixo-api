const { validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const User = require('../models/User');
const { 
  generateToken, 
  generateRefreshToken, 
  verifyRefreshToken 
} = require('../middleware/auth');
const { 
  asyncHandler, 
  ValidationError, 
  AuthenticationError, 
  NotFoundError 
} = require('../middleware/errorHandler');
const emailService = require('../services/emailService');

/**
 * Register a new user
 * POST /api/auth/register
 */
const register = asyncHandler(async (req, res) => {
  // Check validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ValidationError(errors.array()[0].msg);
  }

  const { firstName, lastName, email, password, phone } = req.body;

  // Check if user already exists
  const existingUser = await User.findByEmail(email);
  if (existingUser) {
    throw new ValidationError('Email address is already registered');
  }

  // Create new user
  const user = new User({
    firstName,
    lastName,
    email,
    password,
    phone,
    security: {
      emailVerificationToken: crypto.randomBytes(32).toString('hex'),
      emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
    }
  });

  await user.save();

  // Send welcome email and verification email
  try {
    await emailService.sendWelcomeEmail(user);
    await emailService.sendEmailVerification(user, user.security.emailVerificationToken);
  } catch (emailError) {
    console.error('Failed to send emails:', emailError);
    // Don't fail registration if email fails
  }

  // Generate tokens
  const token = generateToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  // Remove password from response
  const userResponse = user.toObject();
  delete userResponse.password;

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: {
      user: userResponse,
      token,
      refreshToken
    }
  });
});

/**
 * Login user
 * POST /api/auth/login
 */
const login = asyncHandler(async (req, res) => {
  // Check validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ValidationError(errors.array()[0].msg);
  }

  const { email, password, rememberMe } = req.body;

  // Find user and include password for comparison
  const user = await User.findByEmail(email).select('+password');
  
  if (!user) {
    throw new AuthenticationError('Invalid email or password');
  }

  // Check if account is locked
  if (user.isLocked) {
    throw new AuthenticationError('Account is temporarily locked due to multiple failed login attempts');
  }

  // Check if account is suspended
  if (user.status === 'suspended') {
    throw new AuthenticationError('Account has been suspended. Please contact support.');
  }

  // Verify password
  const isPasswordValid = await user.comparePassword(password);
  
  if (!isPasswordValid) {
    // Increment login attempts
    await user.incLoginAttempts();
    throw new AuthenticationError('Invalid email or password');
  }

  // Reset login attempts on successful login
  await user.resetLoginAttempts();

  // Generate tokens
  const tokenExpiry = rememberMe ? '30d' : '7d';
  const token = generateToken(user._id, tokenExpiry);
  const refreshToken = generateRefreshToken(user._id);

  // Update last login
  user.security.lastLogin = new Date();
  await user.save();

  // Remove password from response
  const userResponse = user.toObject();
  delete userResponse.password;

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      user: userResponse,
      token,
      refreshToken
    }
  });
});

/**
 * Admin login with admin code
 * POST /api/auth/admin/login
 */
const adminLogin = asyncHandler(async (req, res) => {
  // Check validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ValidationError(errors.array()[0].msg);
  }

  const { email, password, adminCode } = req.body;

  // Verify admin code
  if (adminCode !== process.env.ADMIN_CODE) {
    throw new AuthenticationError('Invalid admin code');
  }

  // Find user and include password for comparison
  const user = await User.findByEmail(email).select('+password');
  
  if (!user) {
    throw new AuthenticationError('Invalid credentials');
  }

  // Check if user is admin
  if (user.role !== 'admin' && user.role !== 'super_admin') {
    throw new AuthenticationError('Admin access required');
  }

  // Check if account is locked
  if (user.isLocked) {
    throw new AuthenticationError('Account is temporarily locked');
  }

  // Verify password
  const isPasswordValid = await user.comparePassword(password);
  
  if (!isPasswordValid) {
    await user.incLoginAttempts();
    throw new AuthenticationError('Invalid credentials');
  }

  // Reset login attempts on successful login
  await user.resetLoginAttempts();

  // Generate tokens with shorter expiry for admin
  const token = generateToken(user._id, '4h');
  const refreshToken = generateRefreshToken(user._id);

  // Update last login
  user.security.lastLogin = new Date();
  await user.save();

  // Remove password from response
  const userResponse = user.toObject();
  delete userResponse.password;

  res.json({
    success: true,
    message: 'Admin login successful',
    data: {
      user: userResponse,
      token,
      refreshToken
    }
  });
});

/**
 * Refresh access token
 * POST /api/auth/refresh
 */
const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    throw new ValidationError('Refresh token is required');
  }

  try {
    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);
    
    // Get user
    const user = await User.findById(decoded.userId);
    
    if (!user || user.status !== 'active') {
      throw new AuthenticationError('Invalid refresh token');
    }

    // Generate new access token
    const newToken = generateToken(user._id);

    res.json({
      success: true,
      message: 'Token refreshed successfully',
      data: {
        token: newToken
      }
    });
  } catch (error) {
    throw new AuthenticationError('Invalid refresh token');
  }
});

/**
 * Logout user
 * POST /api/auth/logout
 */
const logout = asyncHandler(async (req, res) => {
  // In a more sophisticated setup, you would blacklist the token
  // For now, we'll just return success and let the client handle token removal
  
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
});

/**
 * Forgot password
 * POST /api/auth/forgot-password
 */
const forgotPassword = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ValidationError(errors.array()[0].msg);
  }

  const { email } = req.body;

  const user = await User.findByEmail(email);
  
  if (!user) {
    // Don't reveal if email exists or not
    return res.json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent'
    });
  }

  // Generate reset token
  const resetToken = crypto.randomBytes(32).toString('hex');
  
  user.security.passwordResetToken = resetToken;
  user.security.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
  
  await user.save();

  // Send password reset email
  try {
    await emailService.sendPasswordResetEmail(user, resetToken);
  } catch (emailError) {
    console.error('Failed to send password reset email:', emailError);
    
    // Clear reset token if email fails
    user.security.passwordResetToken = undefined;
    user.security.passwordResetExpires = undefined;
    await user.save();
    
    throw new Error('Failed to send password reset email. Please try again.');
  }

  res.json({
    success: true,
    message: 'Password reset link has been sent to your email'
  });
});

/**
 * Reset password
 * POST /api/auth/reset-password
 */
const resetPassword = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ValidationError(errors.array()[0].msg);
  }

  const { token, password } = req.body;

  // Find user by reset token
  const user = await User.findOne({
    'security.passwordResetToken': token,
    'security.passwordResetExpires': { $gt: new Date() }
  });

  if (!user) {
    throw new ValidationError('Invalid or expired reset token');
  }

  // Update password
  user.password = password;
  user.security.passwordResetToken = undefined;
  user.security.passwordResetExpires = undefined;
  user.security.loginAttempts = 0;
  user.security.lockUntil = undefined;

  await user.save();

  // Send password change confirmation email
  try {
    await emailService.sendPasswordChangeConfirmation(user);
  } catch (emailError) {
    console.error('Failed to send password change confirmation:', emailError);
  }

  res.json({
    success: true,
    message: 'Password has been reset successfully'
  });
});

/**
 * Verify email
 * POST /api/auth/verify-email
 */
const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.body;

  if (!token) {
    throw new ValidationError('Verification token is required');
  }

  // Find user by verification token
  const user = await User.findOne({
    'security.emailVerificationToken': token,
    'security.emailVerificationExpires': { $gt: new Date() }
  });

  if (!user) {
    throw new ValidationError('Invalid or expired verification token');
  }

  // Mark email as verified
  user.security.emailVerified = true;
  user.security.emailVerificationToken = undefined;
  user.security.emailVerificationExpires = undefined;

  await user.save();

  res.json({
    success: true,
    message: 'Email verified successfully'
  });
});

/**
 * Resend email verification
 * POST /api/auth/resend-verification
 */
const resendVerification = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    throw new ValidationError('Email is required');
  }

  const user = await User.findByEmail(email);
  
  if (!user) {
    throw new NotFoundError('User not found');
  }

  if (user.security.emailVerified) {
    throw new ValidationError('Email is already verified');
  }

  // Generate new verification token
  user.security.emailVerificationToken = crypto.randomBytes(32).toString('hex');
  user.security.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

  await user.save();

  // Send verification email
  try {
    await emailService.sendVerificationEmail(user);
  } catch (emailError) {
    console.error('Failed to send verification email:', emailError);
    throw new Error('Failed to send verification email. Please try again.');
  }

  res.json({
    success: true,
    message: 'Verification email has been sent'
  });
});

/**
 * Get current user profile
 * GET /api/auth/me
 */
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  
  if (!user) {
    throw new NotFoundError('User not found');
  }

  res.json({
    success: true,
    data: {
      user
    }
  });
});

module.exports = {
  register,
  login,
  adminLogin,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification,
  getMe
};
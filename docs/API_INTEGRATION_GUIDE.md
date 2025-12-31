# API Integration Setup Guide

This guide will help you set up the BlissDigitals API integration and fix database connection issues.

## 🔧 Quick Setup Steps

### 1. Get Your BlissDigitals API Token

1. Visit [BlissDigitals.com](https://blissdigitals.com)
2. Login to your account
3. Navigate to the API section
4. Copy your API token

### 2. Configure Environment Variables

**Backend Configuration (`backend/.env`):**
```env
# Replace with your actual BlissDigitals API token
BLISS_API_TOKEN=your_actual_token_here
```

**Frontend Configuration (`frontend/.env`):**
```env
# This should match your backend token for direct API calls (if needed)
REACT_APP_API_TOKEN=your_actual_token_here
```

### 3. Test Your Setup

Run the comprehensive test script:
```bash
cd backend
node test-api-integration.js
```

This will test:
- ✅ BlissDigitals API connection
- ✅ Available services
- ✅ Database connection
- ✅ Environment configuration

## 🚀 Start Your Application

### Backend Server
```bash
cd backend
npm install
npm start
```

### Frontend Client
```bash
cd frontend
npm install
npm run dev
```

## 🔍 API Endpoints Overview

### Services
- `GET /api/services` - Get all available services
- `GET /api/services/usa` - Get USA-specific services

### Numbers
- `POST /api/numbers/purchase` - Purchase a number
- `GET /api/numbers/:id/sms` - Check SMS status
- `GET /api/numbers/:id/codes` - Get SMS codes
- `DELETE /api/numbers/:id/cancel` - Cancel order
- `GET /api/numbers/recent` - Get recent purchases

### Wallet
- `GET /api/wallet/balance` - Get wallet balance
- `POST /api/wallet/fund` - Fund wallet

## 🇺🇸 USA Numbers Features

### Available Services
- **WhatsApp** (₦3,200) - Most popular
- **Telegram** (₦3,500) - Fast activation
- **Signal** (₦3,500) - Secure messaging
- **Twitter/X** (₦3,600) - Social verification
- **Facebook** (₦3,550) - Social platform
- **Instagram** (₦3,800) - Photo sharing
- **Discord** (₦3,400) - Gaming community
- **LinkedIn** (₦4,000) - Professional network

### Features
- ✅ High-quality US phone numbers
- ✅ Instant SMS delivery
- ✅ 20-minute active duration
- ✅ Real-time code updates
- ✅ Copy-to-clipboard functionality

## 🔧 Troubleshooting

### API Token Issues
```bash
# Test your API token
curl -H "Authorization: Bearer YOUR_TOKEN" https://blissdigitals.com/api/server1/services
```

### Database Connection Issues
```bash
# Test database connection
cd backend
node test-db-connection.js
```

### Common Error Solutions

**401 Unauthorized:**
- Check API token is correct
- Verify token format
- Ensure account is active

**403 Forbidden:**
- Check account has API access
- Verify account is funded
- Check IP whitelist (if required)

**Database Connection Failed:**
- Check MongoDB URI in .env
- Verify IP is whitelisted in MongoDB Atlas
- Check username/password

## 📱 Frontend Integration

The frontend now uses your backend API instead of calling BlissDigitals directly:

```javascript
import apiService from '../services/api';

// Get USA services
const services = await apiService.getUSAServices();

// Purchase a number
const result = await apiService.purchaseNumber('wa', 'usa');

// Check SMS codes
const codes = await apiService.getSMSCodes(numberId);
```

## 🔄 Real-time SMS Polling

The system automatically polls for SMS codes every 10 seconds for up to 10 minutes after purchase.

## 💰 Wallet Integration

- Real-time balance updates
- Paystack & Flutterwave integration
- Automatic balance deduction on purchase
- Transaction history tracking

## 📊 Admin Features

- Service pricing control
- User management
- Transaction monitoring
- API usage statistics

## 🔒 Security Features

- JWT authentication
- Rate limiting
- Input validation
- Error handling
- Secure API token storage

## 📞 Support

If you encounter issues:
1. Check the test script output
2. Verify environment variables
3. Check API documentation
4. Contact BlissDigitals support if needed

---

**Next Steps:**
1. Set your real API token in both .env files
2. Run the test script to verify setup
3. Start both backend and frontend servers
4. Test purchasing a USA number
5. Verify SMS codes are received properly
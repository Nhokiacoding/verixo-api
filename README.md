# Verixo SMS Verification API

A robust SMS verification platform backend built with Node.js, Express, and MongoDB.

## 🚀 Features

- **SMS Verification**: Secure SMS verification for multiple platforms
- **Payment Integration**: Paystack and Flutterwave payment processing
- **Email Verification**: Complete email verification system
- **Admin Dashboard**: Comprehensive admin management
- **Wallet System**: User wallet and transaction management
- **Security**: JWT authentication, rate limiting, and security headers
- **Multi-Service Support**: WhatsApp, Telegram, Twitter/X, Facebook, LinkedIn, Gaming

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## 🛠️ Installation

1. Clone the repository:
```bash
git clone https://github.com/Nhokiacoding/verixo-api.git
cd verixo-api
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.production.template .env
```

4. Configure your environment variables in `.env`:
```env
# Database
MONGODB_URI=your_mongodb_connection_string

# JWT
JWT_SECRET=your_jwt_secret_key

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Payment Gateways
PAYSTACK_SECRET_KEY=your_paystack_secret_key
PAYSTACK_PUBLIC_KEY=your_paystack_public_key
FLUTTERWAVE_SECRET_KEY=your_flutterwave_secret_key
FLUTTERWAVE_PUBLIC_KEY=your_flutterwave_public_key

# Frontend URL
FRONTEND_URL=https://your-frontend-domain.com

# Server Configuration
PORT=3001
NODE_ENV=production
```

## 🚀 Deployment

### Railway Deployment

1. Connect your GitHub repository to Railway
2. Set environment variables in Railway dashboard
3. Deploy automatically on push to main branch

### Render Deployment

1. Connect your GitHub repository to Render
2. Configure environment variables
3. Deploy with the provided `render.yaml` configuration

### Vercel Deployment

1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel --prod`
3. Configure environment variables in Vercel dashboard

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/verify-email` - Email verification
- `POST /api/auth/forgot-password` - Password reset

### Service Endpoints
- `GET /api/services` - Get available services
- `POST /api/numbers/request` - Request SMS number
- `GET /api/numbers/messages/:numberId` - Get SMS messages

### Payment Endpoints
- `POST /api/payments/initialize` - Initialize payment
- `POST /api/payments/verify` - Verify payment
- `GET /api/wallet/balance` - Get wallet balance

### Admin Endpoints
- `GET /api/admin/dashboard` - Admin dashboard data
- `GET /api/admin/users` - Manage users
- `GET /api/admin/transactions` - View transactions

## 🔧 Scripts

```bash
# Development
npm run dev          # Start with nodemon
npm start           # Start production server

# Database
npm run seed-db     # Seed database with initial data
npm run setup-db    # Setup database collections
npm run clear-db    # Clear all data

# Testing
npm run test-db     # Test database connection
npm run validate-models  # Validate database models
```

## 🏗️ Project Structure

```
backend/
├── controllers/     # Route controllers
├── middleware/      # Custom middleware
├── models/         # MongoDB models
├── routes/         # API routes
├── services/       # Business logic
├── seeders/        # Database seeders
├── docs/           # Documentation
├── server.js       # Main application file
└── package.json    # Dependencies and scripts
```

## 🔒 Security Features

- **Helmet.js**: Security headers
- **CORS**: Cross-origin resource sharing protection
- **Rate Limiting**: Request rate limiting
- **JWT Authentication**: Secure token-based auth
- **Input Validation**: Request validation middleware
- **Environment Separation**: Secure environment variable handling

## 🌍 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `MONGODB_URI` | MongoDB connection string | Yes |
| `JWT_SECRET` | JWT signing secret | Yes |
| `EMAIL_HOST` | SMTP host | Yes |
| `EMAIL_USER` | SMTP username | Yes |
| `EMAIL_PASS` | SMTP password | Yes |
| `PAYSTACK_SECRET_KEY` | Paystack secret key | Yes |
| `FLUTTERWAVE_SECRET_KEY` | Flutterwave secret key | Yes |
| `FRONTEND_URL` | Frontend application URL | Yes |
| `PORT` | Server port | No (default: 3001) |

## 📊 Health Check

The API includes a health check endpoint at `/health` that returns:
- Server status
- Database connection status
- Security configuration status
- Environment information

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Contact: support@verixo.com

## 🔄 Version History

- **v1.0.0** - Initial release with core SMS verification features
- **v1.1.0** - Added payment integration and wallet system
- **v1.2.0** - Enhanced security and admin features

---

**Built with ❤️ by the Verixo Team**
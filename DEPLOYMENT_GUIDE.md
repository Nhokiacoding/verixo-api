# 🚀 Verixo API Deployment Guide

This guide covers deploying the Verixo SMS Verification API to various cloud platforms.

## 📋 Pre-Deployment Checklist

- [ ] MongoDB database set up and accessible
- [ ] Environment variables configured
- [ ] Payment gateway accounts created (Paystack, Flutterwave)
- [ ] Email service configured (Gmail App Password)
- [ ] Domain name ready (optional)
- [ ] SSL certificate ready (for custom domains)

## 🌐 Platform-Specific Deployment

### 1. Railway (Recommended)

**Why Railway?**
- Easy GitHub integration
- Automatic deployments
- Built-in database options
- Great for Node.js apps

**Steps:**
1. Push code to GitHub
2. Connect GitHub repo to Railway
3. Set environment variables in Railway dashboard
4. Deploy automatically

**Environment Variables to Set:**
```
MONGODB_URI=your_mongodb_connection
JWT_SECRET=your_jwt_secret
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
PAYSTACK_SECRET_KEY=your_paystack_key
FLUTTERWAVE_SECRET_KEY=your_flutterwave_key
FRONTEND_URL=https://your-frontend.com
NODE_ENV=production
```

### 2. Render

**Steps:**
1. Connect GitHub repository
2. Use the provided `render.yaml` configuration
3. Set environment variables in Render dashboard
4. Deploy

**Render Configuration:**
- Build Command: `npm install`
- Start Command: `npm start`
- Health Check Path: `/health`

### 3. Vercel

**Steps:**
1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel --prod`
3. Configure environment variables in Vercel dashboard

**Note:** Vercel is better for frontend; consider Railway or Render for backend.

### 4. Heroku

**Steps:**
1. Install Heroku CLI
2. Create Heroku app: `heroku create verixo-api`
3. Set environment variables: `heroku config:set MONGODB_URI=...`
4. Deploy: `git push heroku main`

### 5. DigitalOcean App Platform

**Steps:**
1. Connect GitHub repository
2. Configure build and run commands
3. Set environment variables
4. Deploy

## 🔧 Environment Configuration

### Required Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb+srv://user:pass@cluster.mongodb.net/db` |
| `JWT_SECRET` | JWT signing secret | `your-super-secret-key` |
| `EMAIL_HOST` | SMTP host | `smtp.gmail.com` |
| `EMAIL_PORT` | SMTP port | `587` |
| `EMAIL_USER` | SMTP username | `your-email@gmail.com` |
| `EMAIL_PASS` | SMTP password | `your-app-password` |
| `PAYSTACK_SECRET_KEY` | Paystack secret key | `sk_live_...` |
| `FLUTTERWAVE_SECRET_KEY` | Flutterwave secret key | `FLWSECK_LIVE-...` |
| `FRONTEND_URL` | Frontend URL | `https://verixo.com` |
| `NODE_ENV` | Environment | `production` |
| `PORT` | Server port | `3001` |

### Optional Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `RATE_LIMIT_WINDOW` | Rate limit window (minutes) | `15` |
| `RATE_LIMIT_MAX` | Max requests per window | `100` |
| `LOGIN_RATE_LIMIT_MAX` | Max login attempts | `5` |

## 🗄️ Database Setup

### MongoDB Atlas (Recommended)

1. Create MongoDB Atlas account
2. Create a new cluster
3. Create database user
4. Whitelist IP addresses (0.0.0.0/0 for cloud deployment)
5. Get connection string
6. Set `MONGODB_URI` environment variable

### Self-Hosted MongoDB

1. Install MongoDB on your server
2. Configure authentication
3. Set up firewall rules
4. Create connection string
5. Set `MONGODB_URI` environment variable

## 📧 Email Configuration

### Gmail Setup

1. Enable 2-Factor Authentication on Gmail
2. Generate App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate password for "Mail"
3. Use generated password as `EMAIL_PASS`

### Other Email Providers

- **SendGrid**: Use SMTP credentials
- **Mailgun**: Use SMTP credentials
- **AWS SES**: Configure SMTP settings

## 💳 Payment Gateway Setup

### Paystack

1. Create Paystack account
2. Get API keys from dashboard
3. Set webhook URL: `https://your-api.com/api/payments/paystack/webhook`
4. Configure webhook events

### Flutterwave

1. Create Flutterwave account
2. Get API keys from dashboard
3. Set webhook URL: `https://your-api.com/api/payments/flutterwave/webhook`
4. Configure webhook events

## 🔒 Security Considerations

### Production Security Checklist

- [ ] Use HTTPS (SSL certificate)
- [ ] Set strong JWT secret
- [ ] Configure CORS properly
- [ ] Enable rate limiting
- [ ] Use environment variables for secrets
- [ ] Set up monitoring and logging
- [ ] Configure firewall rules
- [ ] Regular security updates

### Environment Variables Security

- Never commit `.env` files to git
- Use platform-specific secret management
- Rotate secrets regularly
- Use different keys for different environments

## 📊 Monitoring and Logging

### Health Checks

The API includes a health check endpoint at `/health`:
```json
{
  "success": true,
  "message": "VirtNum API is running",
  "timestamp": "2025-01-01T00:00:00.000Z",
  "version": "1.0.0",
  "environment": "production",
  "security": {
    "helmet": "enabled",
    "cors": "strict",
    "rateLimit": "active",
    "mongodb": "connected"
  }
}
```

### Logging

- Application logs are written to console
- Use platform logging services (Railway logs, Render logs, etc.)
- Consider external logging services (LogRocket, Sentry)

## 🚨 Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check MongoDB URI
   - Verify network access
   - Check credentials

2. **Email Not Sending**
   - Verify SMTP credentials
   - Check Gmail App Password
   - Verify email service status

3. **Payment Issues**
   - Check API keys
   - Verify webhook URLs
   - Check payment provider status

4. **CORS Errors**
   - Verify `FRONTEND_URL` setting
   - Check CORS configuration
   - Ensure proper headers

### Debug Commands

```bash
# Test database connection
npm run test-db

# Validate models
npm run validate-models

# Check health endpoint
curl https://your-api.com/health
```

## 📈 Performance Optimization

### Production Optimizations

1. **Database Indexing**
   - Add indexes for frequently queried fields
   - Monitor query performance

2. **Caching**
   - Implement Redis for session storage
   - Cache frequently accessed data

3. **Load Balancing**
   - Use multiple server instances
   - Configure load balancer

4. **CDN**
   - Use CDN for static assets
   - Optimize image delivery

## 🔄 Continuous Deployment

### GitHub Actions (Example)

```yaml
name: Deploy to Railway

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Railway
        uses: railway-app/railway-action@v1
        with:
          railway-token: ${{ secrets.RAILWAY_TOKEN }}
```

## 📞 Support

If you encounter issues during deployment:

1. Check the logs on your deployment platform
2. Verify all environment variables are set
3. Test the health endpoint
4. Check database connectivity
5. Contact support if needed

---

**Happy Deploying! 🚀**
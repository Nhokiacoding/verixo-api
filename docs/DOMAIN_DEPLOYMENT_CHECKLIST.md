# Domain Deployment Checklist

## Pre-Deployment Setup

### 1. Domain Configuration
- [ ] Purchase your domain
- [ ] Set up DNS records:
  - [ ] A record: `your-domain.com` → Your server IP
  - [ ] CNAME record: `api.your-domain.com` → Your server IP
  - [ ] CNAME record: `www.your-domain.com` → `your-domain.com`

### 2. SSL Certificate
- [ ] Obtain SSL certificate (Let's Encrypt recommended)
- [ ] Configure SSL on your server
- [ ] Update SSL paths in production environment

### 3. Environment Variables Update

#### Backend (.env)
Replace `your-domain.com` with your actual domain in:
- [ ] `PRODUCTION_FRONTEND_URL`
- [ ] `PRODUCTION_BACKEND_URL`
- [ ] `DOMAIN_NAME`
- [ ] `EMAIL_FROM`
- [ ] `EMAIL_SUPPORT`
- [ ] `ADMIN_EMAIL`
- [ ] `CORS_ORIGIN`

#### Frontend (.env)
Replace `your-domain.com` with your actual domain in:
- [ ] `REACT_APP_API_URL`
- [ ] `REACT_APP_DOMAIN`
- [ ] `REACT_APP_SUPPORT_EMAIL`

### 4. Security Updates for Production
- [ ] Change `JWT_SECRET` to a strong, unique secret
- [ ] Change `JWT_REFRESH_SECRET` to a strong, unique secret
- [ ] Update `ADMIN_PASSWORD` to a strong password
- [ ] Update `ADMIN_CODE` to a unique code
- [ ] Verify all API keys are production keys

### 5. Database Configuration
✅ MongoDB connection string is already updated:
```
mongodb+srv://verixo_db_user:tAvpji9A3l70lGeb@verixo0.ic2io5u.mongodb.net/?retryWrites=true&w=majority&appName=Verixo0
```

### 6. Email Configuration
- [ ] Update email templates with your domain
- [ ] Test email sending functionality
- [ ] Configure email DNS records (SPF, DKIM, DMARC)

### 7. Payment Gateway Configuration
✅ Payment keys are already configured for production:
- Paystack Live Keys: Ready
- Flutterwave Live Keys: Ready

## Deployment Steps

### 1. Server Setup
- [ ] Deploy backend to your server
- [ ] Deploy frontend to your server or CDN
- [ ] Configure reverse proxy (Nginx recommended)
- [ ] Set up process manager (PM2 recommended)

### 2. Environment Configuration
- [ ] Copy `.env.production` to `.env` on your server
- [ ] Update all placeholder values with actual domain
- [ ] Restart your application

### 3. Testing
- [ ] Test all API endpoints
- [ ] Test payment functionality
- [ ] Test email notifications
- [ ] Test user registration and login
- [ ] Test admin functionality

### 4. Monitoring
- [ ] Set up application monitoring
- [ ] Configure error logging
- [ ] Set up uptime monitoring
- [ ] Configure backup procedures

## Quick Domain Replacement Commands

When you have your domain, run these commands to replace placeholders:

### Backend
```bash
# Replace your-domain.com with actual domain in backend files
find backend/ -name "*.env*" -exec sed -i 's/your-domain\.com/ACTUAL-DOMAIN.com/g' {} +
```

### Frontend
```bash
# Replace your-domain.com with actual domain in frontend files
find frontend/ -name "*.env*" -exec sed -i 's/your-domain\.com/ACTUAL-DOMAIN.com/g' {} +
```

## Current Status
✅ MongoDB connection string updated
✅ Environment files prepared for domain
✅ Production templates created
✅ Payment gateways configured
⏳ Waiting for domain purchase
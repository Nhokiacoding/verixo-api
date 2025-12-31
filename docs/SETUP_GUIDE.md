# VirtNum Setup Guide

## 🚀 Quick Start

### 1. Environment Setup

Your live payment keys have been configured:

**Backend (.env):**
```env
# Payment Gateway Configuration - Paystack
PAYSTACK_SECRET_KEY=sk_live_your_paystack_secret_key_here
PAYSTACK_PUBLIC_KEY=pk_live_your_paystack_public_key_here

# Payment Gateway Configuration - Flutterwave
FLUTTERWAVE_SECRET_KEY=FLWSECK-a010d340591c5b0574c59be01e8e9067-19b47b029bvt-X
FLUTTERWAVE_PUBLIC_KEY=FLWPUBK-a4e106f6eafee77b197f5c09f07cba50-X
FLUTTERWAVE_ENCRYPTION_KEY=a010d340591c31fbd30a3be2
```

**Frontend (.env):**
```env
REACT_APP_PAYSTACK_PUBLIC_KEY=pk_live_your_paystack_public_key_here
REACT_APP_FLUTTERWAVE_PUBLIC_KEY=FLWPUBK-a4e106f6eafee77b197f5c09f07cba50-X
```

### 2. Additional Keys You Need to Add

#### BlissDigitals API (Required for SMS services)
Add to `backend/.env`:
```env
BLISS_API_TOKEN=your_actual_blissdigitals_token_here
```

#### Flutterwave (Optional - if you want dual payment options)
✅ **Already configured with your live keys!**
- Secret Key: `FLWSECK-a010d340591c5b0574c59be01e8e9067-19b47b029bvt-X`
- Public Key: `FLWPUBK-a4e106f6eafee77b197f5c09f07cba50-X`
- Encryption Key: `a010d340591c31fbd30a3be2`

#### Email Service (For notifications)
Add to `backend/.env`:
```env
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
```

### 3. Database Seeding

Run these commands in the backend directory:

```bash
# Install dependencies
npm install

# Validate your environment setup
npm run seed:validate

# Seed all data (admin user + services + test users)
npm run seed

# Or seed individually:
npm run seed:admin     # Create admin user only
npm run seed:services  # Create services only
npm run seed:users     # Create test users only

# View system information
npm run seed:info

# Reset everything (clear + seed)
npm run seed:reset
```

### 4. Default Admin Credentials

After seeding, you can login with:
- **Email:** admin@virtnum.com
- **Password:** admin123456
- **Role:** super_admin

### 5. Available Services

The seeder creates these services:

| Service | Code | Price | Category |
|---------|------|-------|----------|
| WhatsApp | WA | ₦480 | messaging |
| Telegram | TG | ₦350 | messaging |
| Instagram | IG | ₦520 | social |
| Facebook | FB | ₦450 | social |
| Twitter/X | TW | ₦380 | social |
| TikTok | TT | ₦500 | social |
| Google | GO | ₦400 | email |
| Yahoo | YH | ₦380 | email |
| LinkedIn | LI | ₦600 | professional |
| Discord | DC | ₦320 | gaming |

### 6. Update Service Prices

You can update prices using the CLI:

```bash
# Update specific service prices
node seeders/index.js prices WA:500 TG:400 IG:550

# Or use npm script
npm run seed:validate && node seeders/index.js prices WA:500
```

### 7. Start the Application

```bash
# Backend (from backend directory)
npm run dev

# Frontend (from frontend directory)
npm install
npm run dev
```

## 🔧 Advanced Configuration

### Environment Variables Reference

**Required for Production:**
- `PAYSTACK_SECRET_KEY` ✅ (Already set - Live mode)
- `PAYSTACK_PUBLIC_KEY` ✅ (Already set - Live mode)
- `FLUTTERWAVE_SECRET_KEY` ✅ (Already set - Live mode)
- `FLUTTERWAVE_PUBLIC_KEY` ✅ (Already set - Live mode)
- `FLUTTERWAVE_ENCRYPTION_KEY` ✅ (Already set)
- `BLISS_API_TOKEN` ❌ (You need to add this)
- `MONGODB_URI` ✅ (Set to local, update for production)
- `JWT_SECRET` ⚠️ (Change default value)

**Optional but Recommended:**
- `EMAIL_USER` and `EMAIL_PASS` (For notifications)
- `ADMIN_EMAIL` and `ADMIN_PASSWORD` (Custom admin)

### Security Checklist

- [ ] Change default JWT_SECRET
- [ ] Update ADMIN_PASSWORD
- [ ] Set up email notifications
- [ ] Configure CORS for production
- [ ] Set up SSL certificates
- [ ] Configure rate limiting
- [ ] Set up monitoring

### Database Commands

```bash
# View current data
npm run seed:info

# Clear all data (be careful!)
npm run seed:clear

# Reset with fresh data
npm run seed:reset

# Validate environment
npm run seed:validate
```

## 🚨 Important Notes

1. **Live Keys Active:** Both Paystack and Flutterwave live keys are now configured. Test thoroughly before going live.

2. **Dual Payment Options:** Users can now choose between Paystack and Flutterwave for payments.

3. **BlissDigitals Token:** You must add your actual BlissDigitals API token for SMS services to work.

4. **Database:** Currently set to local MongoDB. Update `MONGODB_URI` for production.

5. **Security:** Change default passwords and secrets before production deployment.

6. **Testing:** Use test users (john.doe@example.com, jane.smith@example.com) with password "password123" for development.

7. **Payment Fees:** 
   - Paystack: 1.5% + ₦100 (capped at ₦2,000)
   - Flutterwave: 1.4% (capped at ₦2,000)

## 📞 Next Steps

1. Add your BlissDigitals API token
2. Run the seeder: `npm run seed`
3. Start both backend and frontend
4. Login as admin and test the system
5. Configure additional payment methods if needed
6. Set up email notifications
7. Deploy to production environment

## 🐛 Troubleshooting

**Seeding fails?**
- Check MongoDB is running
- Verify environment variables with `npm run seed:validate`
- Check database connection string

**Payment not working?**
- Verify Paystack keys are correct
- Check network connectivity
- Review payment controller logs

**Services not loading?**
- Ensure services are seeded: `npm run seed:services`
- Check BlissDigitals API token
- Verify service controller endpoints
# Complete Setup Guide

## Issues Fixed
- ✅ Server middleware error fixed
- ✅ Email validation regex fixed
- ✅ Logo display fixed in login/register

## 1. MongoDB Atlas Setup

**Problem**: Your IP address isn't whitelisted in MongoDB Atlas.

**Solution**:
1. Go to [MongoDB Atlas](https://cloud.mongodb.com/)
2. Login to your account
3. Select your cluster (Verixo0)
4. Go to **Network Access** (in left sidebar)
5. Click **Add IP Address**
6. Choose **Add Current IP Address** or **Allow Access from Anywhere** (0.0.0.0/0)
7. Click **Confirm**

**Alternative**: If you want to allow all IPs temporarily:
- Add IP: `0.0.0.0/0` (allows all IPs - use only for development)

## 2. Gmail Configuration

**Step 1: Enable 2-Factor Authentication**
1. Go to [Google Account Security](https://myaccount.google.com/security)
2. Enable 2-Step Verification if not already enabled

**Step 2: Create App Password**
1. Go to [App Passwords](https://myaccount.google.com/apppasswords)
2. Select app: **Mail**
3. Select device: **Other (custom name)**
4. Enter name: **Verixo Backend**
5. Click **Generate**
6. Copy the 16-character password (like: `abcd efgh ijkl mnop`)

**Step 3: Update .env File**
Replace these lines in `backend/.env`:
```env
EMAIL_USER=your-actual-gmail@gmail.com
EMAIL_PASS=abcd efgh ijkl mnop
```

**Example**:
```env
EMAIL_USER=john.doe@gmail.com
EMAIL_PASS=abcd efgh ijkl mnop
```

## 3. Testing Steps

After completing both setups:

1. **Restart backend server**:
   ```bash
   cd backend
   npm run dev
   ```

2. **Run database seeding**:
   ```bash
   npm run seed-db
   ```

3. **Start frontend**:
   ```bash
   cd frontend
   npm run dev
   ```

## 4. Verification

- Backend should start without errors on port 3001
- Database seeding should complete successfully
- Registration should send welcome emails
- Login/register pages should show logo properly

## 5. Troubleshooting

**If MongoDB still fails**:
- Check if your internet connection is stable
- Verify the MongoDB URI in .env is correct
- Try using a VPN if your ISP blocks MongoDB Atlas

**If emails don't send**:
- Verify Gmail credentials are correct
- Check if 2FA is enabled on your Google account
- Make sure you're using an App Password, not your regular password

**If server still crashes**:
- Check for any syntax errors in the files
- Restart your terminal/command prompt
- Clear npm cache: `npm cache clean --force`
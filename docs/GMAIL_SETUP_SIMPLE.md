# Gmail Setup for Verixo Email Service

## Quick Gmail Configuration

### Step 1: Create Gmail Account (if needed)
If you don't have a Gmail account for Verixo:
1. Go to [Gmail.com](https://gmail.com)
2. Click "Create account" → "For business"
3. Suggested email: `verixo.service@gmail.com` or `noreply.verixo@gmail.com`

### Step 2: Enable 2-Factor Authentication
1. Go to [myaccount.google.com](https://myaccount.google.com)
2. Click "Security" (left sidebar)
3. Find "2-Step Verification" → Click "Get started"
4. Follow the setup process (use your phone number)

### Step 3: Create App Password
1. Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
2. You might need to sign in again
3. Select app: **Mail**
4. Select device: **Other (Custom name)**
5. Type: **Verixo Backend**
6. Click **GENERATE**
7. **Copy the 16-character password** (example: `abcd efgh ijkl mnop`)

### Step 4: Update Your .env File
Open `backend/.env` and replace these lines:

```env
EMAIL_USER=your-gmail-here@gmail.com
EMAIL_PASS=your-16-character-app-password
```

**Example:**
```env
EMAIL_USER=verixo.service@gmail.com
EMAIL_PASS=abcd efgh ijkl mnop
```

### Step 5: Test
1. Save the .env file
2. Restart your backend server
3. Try registering a new user
4. Check if you receive the welcome email

## Troubleshooting

**"Less secure app access" error:**
- Make sure you're using an App Password, not your regular Gmail password
- Verify 2FA is enabled

**Still not working:**
- Double-check the email and password in .env
- Make sure there are no extra spaces
- Try creating a new app password

**Alternative Email Services:**
If Gmail doesn't work, you can also use:
- Outlook/Hotmail
- Yahoo Mail
- SendGrid (for production)

## Current Email Templates
Once configured, Verixo will send:
- ✅ Welcome emails for new users
- ✅ Email verification links
- ✅ Password reset emails
- ✅ SMS code notifications
- ✅ Wallet funding confirmations
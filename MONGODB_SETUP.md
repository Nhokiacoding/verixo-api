# MongoDB Atlas Setup Guide

## 🚨 Current Issue: Authentication Failed

The error "bad auth : Authentication failed" means the database user credentials are incorrect.

## 🔧 Fix Authentication Issue:

### Step 1: Check Database User
1. Go to [MongoDB Atlas](https://cloud.mongodb.com/)
2. Login to your account
3. Select your cluster (Verixo0)
4. Click "Database Access" in the left sidebar
5. Look for user: `verixo_db_user`

### Step 2: Reset Database User Password
1. In Database Access, find `verixo_db_user`
2. Click "Edit" (pencil icon)
3. Click "Edit Password"
4. Choose "Autogenerate Secure Password" OR set a custom password
5. **COPY THE NEW PASSWORD** - you'll need it!
6. Click "Update User"

### Step 3: Update Your .env File
Replace the password in your connection string:

**Current .env:**
```
MONGODB_URI=mongodb+srv://verixo_db_user:tAvpji9A3l70lGeb@verixo0.ic2io5u.mongodb.net/virtnum?retryWrites=true&w=majority&appName=Verixo0
```

**Updated .env (replace OLD_PASSWORD with new one):**
```
MONGODB_URI=mongodb+srv://verixo_db_user:NEW_PASSWORD@verixo0.ic2io5u.mongodb.net/virtnum?retryWrites=true&w=majority&appName=Verixo0
```

### Step 4: Alternative - Create New Database User
If the user doesn't exist or you want a fresh start:

1. In "Database Access", click "Add New Database User"
2. Choose "Password" authentication
3. Username: `virtnum_user` (or any name you prefer)
4. Click "Autogenerate Secure Password" and **COPY IT**
5. Database User Privileges: "Read and write to any database"
6. Click "Add User"
7. Update your .env with the new credentials

## 🔍 Common Issues:

### Issue 1: Password Contains Special Characters
If your password has special characters like `@`, `#`, `%`, etc., they need to be URL encoded:
- `@` becomes `%40`
- `#` becomes `%23`
- `%` becomes `%25`
- `+` becomes `%2B`

### Issue 2: Wrong Database Name
Make sure the database name in the connection string is `virtnum` (not `test` or other names).

### Issue 3: User Doesn't Have Permissions
The database user needs "Read and write to any database" permissions.

## 🧪 Test After Fix:
```bash
cd backend
npm run test-db
```

## 📋 MongoDB Atlas Checklist:
- [ ] Cluster is running (not paused)
- [ ] Database user exists with correct permissions
- [ ] Network access allows your IP
- [ ] Connection string is correct in .env file

## 🔗 Your Connection Details:
- **Cluster**: Verixo0
- **Database**: virtnum
- **User**: verixo_db_user

If you continue having issues, check the MongoDB Atlas dashboard for any cluster status warnings.
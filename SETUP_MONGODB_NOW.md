# 🚀 Quick Setup: MongoDB Atlas (5 Minutes)

Since Docker isn't installed, let's use **MongoDB Atlas** (free cloud database).

## Step-by-Step Guide

### 1. Create MongoDB Atlas Account (2 min)

1. Go to: **https://www.mongodb.com/cloud/atlas/register**
2. Sign up (use Google/GitHub for faster signup)
3. Verify email if needed

### 2. Create Free Cluster (1 min)

1. Click **"Build a Database"**
2. Select **"FREE (M0)"** - it's free forever!
3. Choose any cloud provider (AWS recommended)
4. Choose region closest to you
5. Click **"Create"** (wait 1-3 minutes)

### 3. Create Database User (1 min)

1. Click **"Database Access"** (left sidebar)
2. Click **"Add New Database User"**
3. Authentication: **"Password"**
4. Username: `spaceout`
5. Password: Create a password (save it! Example: `MyPassword123`)
6. Privileges: **"Read and write to any database"**
7. Click **"Add User"**

### 4. Whitelist IP Address (30 sec)

1. Click **"Network Access"** (left sidebar)
2. Click **"Add IP Address"**
3. Click **"Allow Access from Anywhere"** (for development)
   - This adds `0.0.0.0/0` - allows all IPs
4. Click **"Confirm"**

### 5. Get Connection String (30 sec)

1. Go back to **"Database"** (left sidebar)
2. Click **"Connect"** button on your cluster
3. Choose **"Connect your application"**
4. Driver: **Node.js**, Version: **5.5 or later**
5. **Copy the connection string** - it looks like:
   ```
   mongodb+srv://spaceout:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

### 6. Update Your .env File

Open your `.env` file and add this line (replace with your actual connection string):

```env
# MongoDB Atlas Connection
MONGODB_URI=mongodb+srv://spaceout:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/spaceout?retryWrites=true&w=majority

# API Server
VITE_API_URL=http://localhost:3001/api

# JWT Secret
JWT_SECRET=spaceout-secret-key-12345

# Use MongoDB
VITE_USE_MONGODB=true
```

**Important:** 
- Replace `YOUR_PASSWORD` with your actual database password
- Replace `cluster0.xxxxx` with your actual cluster name
- If your password has special characters, URL-encode them:
  - `@` → `%40`
  - `#` → `%23`
  - `$` → `%24`

### 7. Test Connection

```bash
npm run check:mongodb
```

Should show: ✅ Successfully connected to MongoDB!

### 8. Create Test Accounts

```bash
npm run seed:mongodb
```

Should create:
- ✅ admin@spaceout.com
- ✅ seller@spaceout.com  
- ✅ client@spaceout.com

### 9. Start Server

```bash
npm run server
```

Keep this terminal open!

### 10. Start Frontend (New Terminal)

Open a **new terminal** and run:

```bash
npm run dev
```

### 11. Test Login! 🎉

Go to: **http://localhost:8080/auth**

Sign in with:
- **Admin**: `admin@spaceout.com` / `admin123`
- **Seller**: `seller@spaceout.com` / `seller123`
- **Client**: `client@spaceout.com` / `client123`

## Need Help?

If you get errors:

1. **"Authentication failed"**
   - Check username/password in connection string
   - Make sure password is URL-encoded if it has special chars

2. **"IP not whitelisted"**
   - Go to Network Access → Add IP Address → Allow from anywhere

3. **"Cannot connect"**
   - Check internet connection
   - Verify connection string format
   - Make sure cluster is running (not paused)

## Alternative: Install MongoDB Locally

If you prefer local MongoDB:

1. Download: https://www.mongodb.com/try/download/community
2. Install (takes 5 minutes)
3. MongoDB runs as Windows service automatically
4. Update `.env`:
   ```env
   MONGODB_URI=mongodb://localhost:27017/spaceout
   ```
5. Run: `npm run seed:mongodb`



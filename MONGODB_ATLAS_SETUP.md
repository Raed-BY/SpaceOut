# MongoDB Atlas Setup (Easiest Option) 🚀

## Step 1: Create Free MongoDB Atlas Account

1. Go to: https://www.mongodb.com/cloud/atlas/register
2. Sign up with Google, GitHub, or email
3. Verify your email if needed

## Step 2: Create a Free Cluster

1. After logging in, click **"Build a Database"**
2. Choose **"FREE" (M0)** tier (it's free forever)
3. Choose a cloud provider (AWS, Google Cloud, or Azure)
4. Choose a region close to you
5. Click **"Create"** (takes 1-3 minutes)

## Step 3: Create Database User

1. Under "Security" → **"Database Access"**
2. Click **"Add New Database User"**
3. Choose **"Password"** authentication
4. Username: `spaceout` (or any username)
5. Password: Create a strong password (save it!)
6. Database User Privileges: **"Read and write to any database"**
7. Click **"Add User"**

## Step 4: Whitelist Your IP

1. Under "Security" → **"Network Access"**
2. Click **"Add IP Address"**
3. For development, click **"Allow Access from Anywhere"** (adds 0.0.0.0/0)
   - Or add your specific IP address
4. Click **"Confirm"**

## Step 5: Get Connection String

1. Go back to **"Database"** → Click **"Connect"** on your cluster
2. Choose **"Connect your application"**
3. Driver: **Node.js**
4. Version: **5.5 or later**
5. Copy the connection string (looks like):
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

## Step 6: Update Your .env File

Open your `.env` file and add/update:

```env
# Replace <username> and <password> with your database user credentials
# Replace cluster0.xxxxx with your actual cluster name
MONGODB_URI=mongodb+srv://spaceout:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/spaceout?retryWrites=true&w=majority

# API Server URL
VITE_API_URL=http://localhost:3001/api

# JWT Secret (change this!)
JWT_SECRET=spaceout-secret-key-change-in-production-12345

# Use MongoDB instead of Supabase
VITE_USE_MONGODB=true
```

**Important:** Replace:
- `spaceout` with your database username
- `YOUR_PASSWORD` with your database password
- `cluster0.xxxxx` with your actual cluster name

## Step 7: Seed Test Accounts

```bash
npm run seed:mongodb
```

You should see:
```
✅ Connected to MongoDB
✓ Created admin@spaceout.com (admin)
✓ Created seller@spaceout.com (seller)
✓ Created client@spaceout.com (client)
```

## Step 8: Start the Server

```bash
npm run server
```

You should see:
```
✅ MongoDB connected successfully
🚀 Server running on http://localhost:3001
```

## Step 9: Start the Frontend

In a **new terminal**:
```bash
npm run dev
```

## Step 10: Test It!

1. Go to: http://localhost:8080/auth
2. Sign in with:
   - **Admin**: `admin@spaceout.com` / `admin123`
   - **Seller**: `seller@spaceout.com` / `seller123`
   - **Client**: `client@spaceout.com` / `client123`

## Troubleshooting

### "Authentication failed"
- Check your username and password in the connection string
- Make sure you URL-encode special characters in the password

### "IP not whitelisted"
- Go to Network Access in Atlas
- Add your current IP or use 0.0.0.0/0 for development

### "Cannot connect"
- Check your internet connection
- Verify the connection string is correct
- Make sure the cluster is running (not paused)

### Connection string format
If your password has special characters, URL-encode them:
- `@` becomes `%40`
- `#` becomes `%23`
- `$` becomes `%24`
- etc.

Or use a simple password without special characters.

## Alternative: Install MongoDB Locally on Windows

If you prefer local MongoDB:

1. Download: https://www.mongodb.com/try/download/community
2. Run the installer
3. Choose "Complete" installation
4. Install as a Windows Service (recommended)
5. MongoDB will start automatically
6. Update `.env`:
   ```env
   MONGODB_URI=mongodb://localhost:27017/spaceout
   ```
7. Run: `npm run seed:mongodb`



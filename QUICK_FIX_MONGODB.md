# Quick Fix: MongoDB Test Accounts

## The Problem
MongoDB isn't running locally. You have two options:

## Option 1: Use MongoDB Atlas (Cloud - Easiest) ⭐

1. **Sign up for free MongoDB Atlas:**
   - Go to https://www.mongodb.com/cloud/atlas/register
   - Create a free account

2. **Create a free cluster:**
   - Click "Build a Database"
   - Choose "FREE" (M0) tier
   - Choose a cloud provider and region
   - Click "Create"

3. **Get your connection string:**
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/`)

4. **Update your `.env` file:**
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/spaceout?retryWrites=true&w=majority
   VITE_API_URL=http://localhost:3001/api
   VITE_USE_MONGODB=true
   JWT_SECRET=your-secret-key-change-in-production
   ```

5. **Whitelist your IP:**
   - In Atlas, go to "Network Access"
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (for development)
   - Or add your specific IP

6. **Run the seed script:**
   ```bash
   npm run seed:mongodb
   ```

7. **Start the server:**
   ```bash
   npm run server
   ```

8. **Start the frontend (in another terminal):**
   ```bash
   npm run dev
   ```

## Option 2: Install Local MongoDB

### Windows:
1. Download MongoDB Community Server: https://www.mongodb.com/try/download/community
2. Install it (default port 27017)
3. MongoDB should start automatically as a service
4. Run: `npm run seed:mongodb`

### Mac:
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
npm run seed:mongodb
```

### Linux:
```bash
sudo apt-get install mongodb
sudo systemctl start mongodb
npm run seed:mongodb
```

### Docker:
```bash
docker run -d -p 27017:27017 --name mongodb mongo
npm run seed:mongodb
```

## After Setup

Test accounts will be created:
- **Admin**: `admin@spaceout.com` / `admin123`
- **Seller**: `seller@spaceout.com` / `seller123`
- **Client**: `client@spaceout.com` / `client123`

Go to `/auth` and sign in!

## Current Status

✅ MongoDB models created
✅ API server created
✅ Auth routes working
✅ Seed script ready
⏳ Need MongoDB running (use Atlas or install locally)



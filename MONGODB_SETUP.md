# MongoDB Setup Guide

## Quick Start

### 1. Install MongoDB

**Option A: Local MongoDB**
- Download from [mongodb.com](https://www.mongodb.com/try/download/community)
- Or use Docker: `docker run -d -p 27017:27017 --name mongodb mongo`

**Option B: MongoDB Atlas (Cloud)**
- Sign up at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
- Create a free cluster
- Get your connection string

### 2. Set Environment Variables

Add to your `.env` file:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/spaceout
# Or for Atlas: mongodb+srv://username:password@cluster.mongodb.net/spaceout

# API Server
VITE_API_URL=http://localhost:3001/api

# JWT Secret (change in production!)
JWT_SECRET=your-secret-key-change-in-production

# Use MongoDB instead of Supabase
VITE_USE_MONGODB=true
```

### 3. Seed Test Accounts

```bash
npm run seed:mongodb
```

This creates:
- **Admin**: `admin@spaceout.com` / `admin123`
- **Seller**: `seller@spaceout.com` / `seller123`
- **Client**: `client@spaceout.com` / `client123`

### 4. Start the Server

```bash
npm run server
```

Or for development with auto-reload:
```bash
npm run dev:server
```

### 5. Start the Frontend

In a separate terminal:
```bash
npm run dev
```

## Switching Between Supabase and MongoDB

### Use MongoDB:
1. Set `VITE_USE_MONGODB=true` in `.env`
2. Start the MongoDB server: `npm run server`
3. Seed accounts: `npm run seed:mongodb`

### Use Supabase:
1. Set `VITE_USE_MONGODB=false` or remove it from `.env`
2. Use Supabase as before

## API Endpoints

- `POST /api/auth/signup` - Create account
- `POST /api/auth/signin` - Sign in
- `GET /api/auth/me` - Get current user
- `GET /api/health` - Health check

## Test Accounts

After running `npm run seed:mongodb`, you can use:

| Role   | Email                  | Password   |
|--------|------------------------|------------|
| Admin  | admin@spaceout.com     | admin123   |
| Seller | seller@spaceout.com   | seller123  |
| Client | client@spaceout.com   | client123  |

## Troubleshooting

### "Cannot connect to MongoDB"
- Make sure MongoDB is running
- Check your `MONGODB_URI` in `.env`
- For Atlas, ensure your IP is whitelisted

### "Server not running"
- Start the server: `npm run server`
- Check that port 3001 is available
- Verify `VITE_API_URL` in `.env` matches the server URL

### "Test accounts don't work"
- Run `npm run seed:mongodb` again
- Check MongoDB connection
- Verify the server is running

## Next Steps

1. Add more API routes for products, orders, etc.
2. Update frontend pages to use MongoDB API
3. Add authentication middleware to protected routes
4. Deploy MongoDB (Atlas) and API server



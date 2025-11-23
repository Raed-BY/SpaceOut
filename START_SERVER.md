# 🚀 How to Start the Application

## The "Failed to Fetch" Error

This error means the **API server is not running**. You need to start it first!

## Step-by-Step Instructions

### 1. Start the API Server (Terminal 1)

Open a terminal and run:

```bash
npm run server
```

You should see:
```
✅ MongoDB connected successfully
🚀 Server running on http://localhost:3001
```

**Keep this terminal open!** The server must stay running.

### 2. Start the Frontend (Terminal 2)

Open a **NEW terminal** (keep the server running) and run:

```bash
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:8080/
```

### 3. Test the Application

1. Go to: **http://localhost:8080/auth**
2. Sign in with:
   - **Admin**: `admin@spaceout.com` / `admin123`
   - **Seller**: `seller@spaceout.com` / `seller123`
   - **Client**: `client@spaceout.com` / `client123`

## Quick Commands

```bash
# Terminal 1 - Start API Server
npm run server

# Terminal 2 - Start Frontend
npm run dev
```

## Troubleshooting

### "Cannot connect to server"
- Make sure `npm run server` is running
- Check that port 3001 is not in use
- Verify `VITE_API_URL=http://localhost:3001/api` in `.env`

### "MongoDB connection error"
- Check your `MONGODB_URI` in `.env`
- Verify MongoDB Atlas cluster is running
- Test connection: `npm run check:mongodb`

### Server won't start
- Check if port 3001 is already in use
- Make sure MongoDB connection string is correct
- Check terminal for error messages

## Development Mode (Auto-reload)

For development with auto-reload:

```bash
# Terminal 1
npm run dev:server

# Terminal 2  
npm run dev
```

This will automatically restart the server when you make changes.



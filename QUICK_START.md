# Quick Start - Test Accounts Setup

## Option 1: Quick Setup (Client Account Only)

If you just need a client account to test, you can create it directly from the Auth page:

1. Go to `/auth` page
2. Click "Create Client Account" button under the Client test account
3. Sign in with: `client@spaceout.com` / `client123`

## Option 2: Full Setup (All Accounts - Admin, Seller, Client)

To create all test accounts with proper roles:

### Step 1: Get Your Supabase Credentials

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Go to **Settings** > **API**
4. Copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` ⚠️ (Keep this secret!)

### Step 2: Create .env File

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your_anon_public_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### Step 3: Run Seed Script

```bash
npm run seed:accounts
```

This will create all three test accounts:
- **Admin**: `admin@spaceout.com` / `admin123`
- **Seller**: `seller@spaceout.com` / `seller123`
- **Client**: `client@spaceout.com` / `client123`

## Troubleshooting

### "Invalid email or password" error

This means the accounts don't exist yet. Run the seed script or create them manually.

### "Missing environment variables" error

Make sure your `.env` file exists and has the correct values.

### Email confirmation required

The seed script auto-confirms emails. If you created accounts manually, you may need to:
1. Check your email for confirmation link, OR
2. Disable email confirmation in Supabase Dashboard > Authentication > Settings

### Can't create admin/seller accounts

Admin and seller roles require the service role key. Use `npm run seed:accounts` with the service role key set in `.env`.

## Alternative: Create Client Account Only

If you don't have the service role key, you can create just the client account:

```bash
npm run create:test-client
```

Or use the "Create Client Account" button on the Auth page.



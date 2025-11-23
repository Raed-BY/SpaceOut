# Seed Test Accounts Script

This script creates test accounts for the SpaceOut application with different roles (admin, seller, client).

## Test Accounts

After running the script, you can use these accounts to sign in:

- **Admin**: `admin@spaceout.com` / `admin123`
- **Seller**: `seller@spaceout.com` / `seller123`
- **Client**: `client@spaceout.com` / `client123`

## Setup

### 1. Get Your Supabase Service Role Key

The script requires the Supabase Service Role Key (admin key) to create users:

1. Go to your [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Navigate to **Settings** > **API**
4. Copy the **`service_role`** key (⚠️ Keep this secret! Never commit it to version control)

### 2. Set Environment Variables

Create a `.env` file in the project root (if it doesn't exist) and add:

```env
VITE_SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

Or set them as environment variables before running:

**Windows (PowerShell):**
```powershell
$env:VITE_SUPABASE_URL="your_supabase_project_url"
$env:SUPABASE_SERVICE_ROLE_KEY="your_service_role_key"
npm run seed:accounts
```

**Windows (CMD):**
```cmd
set VITE_SUPABASE_URL=your_supabase_project_url
set SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
npm run seed:accounts
```

**Linux/Mac:**
```bash
export VITE_SUPABASE_URL="your_supabase_project_url"
export SUPABASE_SERVICE_ROLE_KEY="your_service_role_key"
npm run seed:accounts
```

### 3. Run the Script

```bash
npm run seed:accounts
```

Or directly with Node:

```bash
node scripts/seed-test-accounts.js
```

## What the Script Does

1. **Checks for existing users** - If a test account already exists, it updates the password and role
2. **Creates new users** - If accounts don't exist, it creates them with:
   - Auto-confirmed email (no email verification needed)
   - Proper profile data
   - Correct role assignments
3. **Updates roles** - Ensures each account has the correct role (admin, seller, or client)

## Troubleshooting

### Error: Missing environment variables
- Make sure you've set both `VITE_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`
- Check that your `.env` file is in the project root

### Error: Invalid API key
- Verify you're using the **service_role** key, not the **anon** key
- Make sure the key hasn't been rotated in your Supabase dashboard

### Error: Permission denied
- The service role key should have full admin access
- Make sure your Supabase project is active and accessible

### Users created but can't sign in
- Check that email confirmation is disabled or users are auto-confirmed
- Verify the passwords match what's shown in the script output
- Try resetting the password through Supabase dashboard if needed

## Security Note

⚠️ **Never commit your `.env` file or service role key to version control!**

The service role key has full admin access to your Supabase project. Keep it secure and only use it for development/testing purposes.



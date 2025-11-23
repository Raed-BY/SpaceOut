# Test Accounts Setup Guide

This guide explains how to set up and use test accounts for the SpaceOut application.

## Quick Start

1. **Set up environment variables** (see below)
2. **Run the seed script**: `npm run seed:accounts`
3. **Use the test accounts** to sign in to the application

## Test Accounts

After running the seed script, you can use these accounts:

| Role   | Email                  | Password   |
|--------|------------------------|------------|
| Admin  | admin@spaceout.com     | admin123   |
| Seller | seller@spaceout.com    | seller123  |
| Client | client@spaceout.com    | client123  |

## Setting Up Environment Variables

### Option 1: Create a `.env` file

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

### Option 2: Set environment variables directly

**Windows (PowerShell):**
```powershell
$env:VITE_SUPABASE_URL="https://your-project-id.supabase.co"
$env:SUPABASE_SERVICE_ROLE_KEY="your_service_role_key"
```

**Windows (CMD):**
```cmd
set VITE_SUPABASE_URL=https://your-project-id.supabase.co
set SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

**Linux/Mac:**
```bash
export VITE_SUPABASE_URL="https://your-project-id.supabase.co"
export SUPABASE_SERVICE_ROLE_KEY="your_service_role_key"
```

## Getting Your Supabase Keys

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Navigate to **Settings** > **API**
4. Copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` (⚠️ Keep this secret!)

## Running the Seed Script

```bash
npm run seed:accounts
```

The script will:
- Create test accounts if they don't exist
- Update passwords and roles if accounts already exist
- Auto-confirm emails (no email verification needed)

## Using Test Accounts in the App

1. Navigate to the `/auth` page
2. Click on any test account button in the "Test Accounts" card
3. The form will auto-fill with the credentials
4. Click "Sign In" to log in

## Features Added

✅ **Clickable test account buttons** - Auto-fill credentials with one click  
✅ **Automatic tab switching** - Switches to sign-in tab when clicking test accounts  
✅ **Seed script** - Easy setup and reset of test accounts  
✅ **Improved error handling** - Better feedback in auth functions  
✅ **Fixed migration syntax** - Corrected SQL function syntax errors  

## Troubleshooting

### Script fails with "Missing environment variables"
- Make sure you've set both `VITE_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`
- Verify the `.env` file is in the project root (if using that method)

### "Invalid API key" error
- Verify you're using the **service_role** key, not the **anon** key
- Make sure the key hasn't been rotated

### Can't sign in after seeding
- Check that email confirmation is disabled in Supabase Auth settings
- Or verify the script set `email_confirm: true` (which it does)
- Try resetting the password through Supabase dashboard

### Users created but wrong roles
- The script updates roles, but if there's an RLS policy issue, contact support
- You can manually update roles in Supabase dashboard: `user_roles` table

## Security Notes

⚠️ **Never commit your `.env` file or service role key!**

The service role key has full admin access. It's already added to `.gitignore`, but always double-check before committing.

## Next Steps

After setting up test accounts:
1. Test the admin dashboard at `/admin/users` and `/admin/products`
2. Test the seller dashboard at `/seller/dashboard`
3. Test the client experience at `/client/dashboard` and `/client/cart`

For more details, see `scripts/README.md`.



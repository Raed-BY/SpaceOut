/**
 * Seed script to create test accounts for admin, seller, and client roles
 * 
 * This script uses Supabase Admin API to create test users.
 * Run with: node scripts/seed-test-accounts.js
 * 
 * Requires environment variables:
 * - VITE_SUPABASE_URL or SUPABASE_URL
 * - SUPABASE_SERVICE_ROLE_KEY (Admin key from Supabase dashboard)
 * 
 * To get your service role key:
 * 1. Go to your Supabase project dashboard
 * 2. Navigate to Settings > API
 * 3. Copy the "service_role" key (keep this secret!)
 */

import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Try to load .env file if it exists
try {
  const envPath = join(__dirname, '..', '.env');
  const envFile = readFileSync(envPath, 'utf-8');
  envFile.split('\n').forEach((line) => {
    // Skip comments and empty lines
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    
    const equalIndex = trimmed.indexOf('=');
    if (equalIndex === -1) return;
    
    const key = trimmed.substring(0, equalIndex).trim();
    let value = trimmed.substring(equalIndex + 1).trim();
    
    // Remove quotes if present
    if ((value.startsWith('"') && value.endsWith('"')) || 
        (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    
    if (key && value && !process.env[key]) {
      process.env[key] = value;
    }
  });
  console.log('✓ Loaded .env file');
} catch (e) {
  // .env file doesn't exist, that's okay
  console.log('ℹ No .env file found, using environment variables');
}

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Missing required environment variables:');
  console.error('   - VITE_SUPABASE_URL or SUPABASE_URL');
  console.error('   - SUPABASE_SERVICE_ROLE_KEY (Admin/Service Role Key)');
  console.error('\n💡 To get your service role key:');
  console.error('   1. Go to your Supabase project dashboard');
  console.error('   2. Navigate to Settings > API');
  console.error('   3. Copy the "service_role" key (keep this secret!)');
  console.error('\n💡 You can set these in a .env file in the project root:');
  console.error('   VITE_SUPABASE_URL=your_supabase_url');
  console.error('   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key');
  process.exit(1);
}

// Create admin client with service role key
const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

const testAccounts = [
  {
    email: 'admin@spaceout.com',
    password: 'admin123',
    firstName: 'Admin',
    lastName: 'User',
    role: 'admin',
  },
  {
    email: 'seller@spaceout.com',
    password: 'seller123',
    firstName: 'Seller',
    lastName: 'User',
    role: 'seller',
  },
  {
    email: 'client@spaceout.com',
    password: 'client123',
    firstName: 'Client',
    lastName: 'User',
    role: 'client',
  },
];

async function seedTestAccounts() {
  console.log('🌱 Starting to seed test accounts...\n');

  for (const account of testAccounts) {
    try {
      // Check if user already exists
      const { data: existingUsers, error: listError } = await supabaseAdmin.auth.admin.listUsers();
      
      if (listError) {
        console.error(`✗ Error listing users:`, listError.message);
        continue;
      }

      const existingUser = existingUsers?.users?.find((u) => u.email === account.email);

      if (existingUser) {
        console.log(`✓ User ${account.email} already exists, updating...`);
        
        // Update user metadata
        const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(existingUser.id, {
          user_metadata: {
            first_name: account.firstName,
            last_name: account.lastName,
          },
        });

        if (updateError) {
          console.error(`  ✗ Error updating metadata:`, updateError.message);
        }

        // Update profile
        const { error: profileError } = await supabaseAdmin
          .from('profiles')
          .update({
            first_name: account.firstName,
            last_name: account.lastName,
          })
          .eq('id', existingUser.id);

        if (profileError) {
          console.error(`  ✗ Error updating profile:`, profileError.message);
        }

        // Check and update roles
        const { data: existingRoles } = await supabaseAdmin
          .from('user_roles')
          .select('role')
          .eq('user_id', existingUser.id);

        const hasRole = existingRoles?.some((r) => r.role === account.role);
        if (!hasRole) {
          // Remove old roles and add new one
          await supabaseAdmin.from('user_roles').delete().eq('user_id', existingUser.id);
          const { error: roleError } = await supabaseAdmin.from('user_roles').insert({
            user_id: existingUser.id,
            role: account.role,
          });
          
          if (roleError) {
            console.error(`  ✗ Error updating role:`, roleError.message);
          } else {
            console.log(`  → Updated role to ${account.role}`);
          }
        }

        // Update password
        const { error: passwordError } = await supabaseAdmin.auth.admin.updateUserById(existingUser.id, {
          password: account.password,
        });
        
        if (passwordError) {
          console.error(`  ✗ Error updating password:`, passwordError.message);
        } else {
          console.log(`  → Updated password`);
        }
      } else {
        // Create new user
        console.log(`Creating user ${account.email}...`);
        const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
          email: account.email,
          password: account.password,
          email_confirm: true, // Auto-confirm email for test accounts
          user_metadata: {
            first_name: account.firstName,
            last_name: account.lastName,
          },
        });

        if (createError) {
          console.error(`✗ Error creating ${account.email}:`, createError.message);
          continue;
        }

        if (!newUser.user) {
          console.error(`✗ Failed to create user ${account.email}`);
          continue;
        }

        // Update role (the trigger will create profile and default 'client' role)
        // We need to replace the default 'client' role with the correct one
        if (account.role !== 'client') {
          await supabaseAdmin.from('user_roles').delete().eq('user_id', newUser.user.id);
          const { error: roleError } = await supabaseAdmin.from('user_roles').insert({
            user_id: newUser.user.id,
            role: account.role,
          });
          
          if (roleError) {
            console.error(`  ✗ Error setting role:`, roleError.message);
          }
        }

        console.log(`✓ Created ${account.email} with role ${account.role}`);
      }
    } catch (error) {
      console.error(`✗ Error processing ${account.email}:`, error.message);
    }
  }

  console.log('\n✅ Test accounts seeding completed!');
  console.log('\n📋 Test Accounts:');
  testAccounts.forEach((acc) => {
    console.log(`   ${acc.role.toUpperCase().padEnd(6)}: ${acc.email} / ${acc.password}`);
  });
  console.log('\n💡 You can now use these accounts to sign in to the application.');
}

seedTestAccounts().catch(console.error);


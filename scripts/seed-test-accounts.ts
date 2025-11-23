/**
 * Seed script to create test accounts for admin, seller, and client roles
 * 
 * This script uses Supabase Admin API to create test users.
 * Run with: npx tsx scripts/seed-test-accounts.ts
 * 
 * Requires environment variables:
 * - VITE_SUPABASE_URL
 * - SUPABASE_SERVICE_ROLE_KEY (Admin key, not the anon key)
 */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Missing required environment variables:');
  console.error('- VITE_SUPABASE_URL or SUPABASE_URL');
  console.error('- SUPABASE_SERVICE_ROLE_KEY (Admin/Service Role Key)');
  process.exit(1);
}

// Create admin client with service role key
const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

interface TestAccount {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'seller' | 'client';
}

const testAccounts: TestAccount[] = [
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
      const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
      const existingUser = existingUsers?.users?.find((u) => u.email === account.email);

      if (existingUser) {
        console.log(`✓ User ${account.email} already exists, updating...`);
        
        // Update user metadata
        await supabaseAdmin.auth.admin.updateUserById(existingUser.id, {
          user_metadata: {
            first_name: account.firstName,
            last_name: account.lastName,
          },
        });

        // Update profile
        await supabaseAdmin
          .from('profiles')
          .update({
            first_name: account.firstName,
            last_name: account.lastName,
          })
          .eq('id', existingUser.id);

        // Check and update roles
        const { data: existingRoles } = await supabaseAdmin
          .from('user_roles')
          .select('role')
          .eq('user_id', existingUser.id);

        const hasRole = existingRoles?.some((r) => r.role === account.role);
        if (!hasRole) {
          // Remove old roles and add new one
          await supabaseAdmin.from('user_roles').delete().eq('user_id', existingUser.id);
          await supabaseAdmin.from('user_roles').insert({
            user_id: existingUser.id,
            role: account.role,
          });
          console.log(`  → Updated role to ${account.role}`);
        }

        // Update password
        await supabaseAdmin.auth.admin.updateUserById(existingUser.id, {
          password: account.password,
        });
        console.log(`  → Updated password`);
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
          await supabaseAdmin.from('user_roles').insert({
            user_id: newUser.user.id,
            role: account.role,
          });
        }

        console.log(`✓ Created ${account.email} with role ${account.role}`);
      }
    } catch (error: any) {
      console.error(`✗ Error processing ${account.email}:`, error.message);
    }
  }

  console.log('\n✅ Test accounts seeding completed!');
  console.log('\nTest Accounts:');
  testAccounts.forEach((acc) => {
    console.log(`  ${acc.role.toUpperCase()}: ${acc.email} / ${acc.password}`);
  });
}

seedTestAccounts().catch(console.error);



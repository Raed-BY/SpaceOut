/**
 * Simple test account creator - uses regular signup API
 * This can create client accounts, but admin/seller roles need the seed script
 * 
 * Run with: node scripts/create-test-accounts-simple.js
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
} catch (e) {
  // .env file doesn't exist, that's okay
}

// Get from environment or prompt user
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;

if (!SUPABASE_URL) {
  console.error('❌ Missing VITE_SUPABASE_URL');
  console.error('   Set it in your .env file or as an environment variable');
  process.exit(1);
}

// Use anon key (from client.ts) - we'll try to get it from env
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;

if (!SUPABASE_ANON_KEY) {
  console.error('❌ Missing VITE_SUPABASE_PUBLISHABLE_KEY');
  console.error('   Get it from: Supabase Dashboard > Settings > API > anon public key');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const testAccounts = [
  {
    email: 'client@spaceout.com',
    password: 'client123',
    firstName: 'Client',
    lastName: 'User',
  },
];

async function createTestAccounts() {
  console.log('🌱 Creating test accounts (using regular signup API)...\n');
  console.log('⚠️  Note: This can only create client accounts.');
  console.log('   For admin/seller accounts, use: npm run seed:accounts\n');

  for (const account of testAccounts) {
    try {
      console.log(`Creating ${account.email}...`);
      
      const { data, error } = await supabase.auth.signUp({
        email: account.email,
        password: account.password,
        options: {
          data: {
            first_name: account.firstName,
            last_name: account.lastName,
          },
        },
      });

      if (error) {
        if (error.message.includes('already registered') || error.message.includes('already exists')) {
          console.log(`✓ ${account.email} already exists`);
        } else {
          console.error(`✗ Error creating ${account.email}:`, error.message);
        }
      } else if (data.user) {
        console.log(`✓ Created ${account.email} successfully!`);
        console.log(`  Note: Email confirmation may be required. Check your Supabase Auth settings.`);
      }
    } catch (error) {
      console.error(`✗ Error processing ${account.email}:`, error.message);
    }
  }

  console.log('\n✅ Done!');
  console.log('\n📋 Test Account:');
  console.log(`   CLIENT: ${testAccounts[0].email} / ${testAccounts[0].password}`);
  console.log('\n💡 For admin/seller accounts, you need to run: npm run seed:accounts');
  console.log('   (Requires SUPABASE_SERVICE_ROLE_KEY in .env)');
}

createTestAccounts().catch(console.error);


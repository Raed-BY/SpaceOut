/**
 * Seed MongoDB test accounts
 * Run with: node scripts/seed-mongodb-accounts.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../server/models/User.js';
import Category from '../server/models/Category.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/spaceout';

const testAccounts = [
  {
    email: 'admin@spaceout.com',
    password: 'admin123',
    firstName: 'Admin',
    lastName: 'User',
    roles: ['admin'],
  },
  {
    email: 'seller@spaceout.com',
    password: 'seller123',
    firstName: 'Seller',
    lastName: 'User',
    roles: ['seller'],
  },
  {
    email: 'client@spaceout.com',
    password: 'client123',
    firstName: 'Client',
    lastName: 'User',
    roles: ['client'],
  },
];

const defaultCategories = [
  { name: 'Men', slug: 'men' },
  { name: 'Women', slug: 'women' },
  { name: 'Children', slug: 'children' },
];

async function seedDatabase() {
  try {
    console.log('🌱 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Clear existing test accounts (optional - comment out if you want to keep existing data)
    console.log('🧹 Cleaning up existing test accounts...');
    for (const account of testAccounts) {
      await User.deleteOne({ email: account.email });
    }

    // Create test accounts
    console.log('👤 Creating test accounts...\n');
    for (const account of testAccounts) {
      const existingUser = await User.findOne({ email: account.email });
      
      if (existingUser) {
        // Update existing user - need to mark password as modified
        existingUser.password = account.password;
        existingUser.markModified('password'); // Mark password as modified to trigger hash
        existingUser.firstName = account.firstName;
        existingUser.lastName = account.lastName;
        existingUser.roles = account.roles;
        await existingUser.save();
        console.log(`✓ Updated ${account.email} (${account.roles[0]})`);
      } else {
        // Create new user
        const user = new User(account);
        await user.save();
        console.log(`✓ Created ${account.email} (${account.roles[0]})`);
      }
    }

    // Create default categories
    console.log('\n📁 Creating default categories...');
    for (const category of defaultCategories) {
      const existing = await Category.findOne({ slug: category.slug });
      if (!existing) {
        await Category.create(category);
        console.log(`✓ Created category: ${category.name}`);
      } else {
        console.log(`→ Category already exists: ${category.name}`);
      }
    }

    console.log('\n✅ Database seeding completed!');
    console.log('\n📋 Test Accounts:');
    testAccounts.forEach((acc) => {
      console.log(`   ${acc.roles[0].toUpperCase().padEnd(6)}: ${acc.email} / ${acc.password}`);
    });
    console.log('\n💡 You can now use these accounts to sign in to the application.');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
}

seedDatabase();


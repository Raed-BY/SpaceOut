/**
 * Check if MongoDB is configured and accessible
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/spaceout';

console.log('🔍 Checking MongoDB setup...\n');
console.log(`Connection string: ${MONGODB_URI.replace(/:[^:@]+@/, ':****@')}\n`);

async function checkConnection() {
  try {
    console.log('⏳ Attempting to connect...');
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    
    console.log('✅ Successfully connected to MongoDB!');
    console.log(`   Database: ${mongoose.connection.name}`);
    console.log(`   Host: ${mongoose.connection.host}`);
    
    // Check if test accounts exist
    const User = (await import('../server/models/User.js')).default;
    const adminCount = await User.countDocuments({ email: 'admin@spaceout.com' });
    const sellerCount = await User.countDocuments({ email: 'seller@spaceout.com' });
    const clientCount = await User.countDocuments({ email: 'client@spaceout.com' });
    
    console.log('\n📊 Test Accounts Status:');
    console.log(`   Admin:  ${adminCount > 0 ? '✅ Exists' : '❌ Missing'}`);
    console.log(`   Seller: ${sellerCount > 0 ? '✅ Exists' : '❌ Missing'}`);
    console.log(`   Client: ${clientCount > 0 ? '✅ Exists' : '❌ Missing'}`);
    
    if (adminCount === 0 && sellerCount === 0 && clientCount === 0) {
      console.log('\n💡 Run "npm run seed:mongodb" to create test accounts');
    }
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Connection failed!');
    console.error(`   Error: ${error.message}\n`);
    
    if (error.message.includes('ECONNREFUSED')) {
      console.log('💡 MongoDB is not running or not accessible.');
      console.log('   Options:');
      console.log('   1. Use MongoDB Atlas (cloud): https://www.mongodb.com/cloud/atlas');
      console.log('   2. Install MongoDB locally: https://www.mongodb.com/try/download/community');
      console.log('   3. Use Docker: docker run -d -p 27017:27017 --name mongodb mongo');
    } else if (error.message.includes('authentication')) {
      console.log('💡 Authentication failed. Check your username and password in MONGODB_URI');
    } else if (error.message.includes('IP')) {
      console.log('💡 IP not whitelisted. Go to MongoDB Atlas > Network Access > Add IP Address');
    } else {
      console.log('💡 Check your MONGODB_URI in .env file');
    }
    
    process.exit(1);
  }
}

checkConnection();



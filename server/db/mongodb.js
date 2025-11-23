import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/spaceout';

export const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || MONGODB_URI;
    console.log(`🔌 Connecting to MongoDB...`);
    console.log(`   URI: ${uri.replace(/:[^:@]+@/, ':****@')}`);
    await mongoose.connect(uri);
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    console.error('💡 Check your MONGODB_URI in .env file');
    process.exit(1);
  }
};

export default mongoose;

import mongoose from 'mongoose';
import User from '../models/User.js';
import dotenv from 'dotenv';

dotenv.config();

const check = async () => {
  const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/event-app';
  await mongoose.connect(MONGODB_URI);
  
  const user = await User.findOne({ email: 'user1@example.com' });
  console.log('User found:', !!user);
  if (user) {
    console.log('Password exists:', !!user.password);
    console.log('Is confirmed:', user.isConfirmed);
  }
  process.exit();
};

check();

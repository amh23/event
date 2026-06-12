import mongoose from 'mongoose';
import User from '../models/User';
import dotenv from 'dotenv';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

dotenv.config();

const testRegister = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/event-app');
  
  const email = 'testuser@example.com';
  await User.deleteOne({ email });

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('Password123!', salt);
  const confirmationToken = crypto.randomBytes(20).toString('hex');
  const confirmationTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

  const userData = {
    email,
    password: hashedPassword,
    userName: 'TestUser',
    confirmationToken,
    confirmationTokenExpires,
  };

  console.log('UserData:', userData);
  const user = await User.create(userData);
  console.log('User created:', user);

  const savedUser = await User.findOne({ email });
  console.log('Saved User token:', savedUser?.confirmationToken);
  
  await mongoose.disconnect();
};

testRegister();

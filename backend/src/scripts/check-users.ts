import mongoose from 'mongoose';
import User from '../models/User';
import dotenv from 'dotenv';

dotenv.config();

const checkUsers = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/event-app');
  const users = await User.find({});
  console.log('Users found:', users.map(u => ({ email: u.email, token: u.confirmationToken })));
  await mongoose.disconnect();
};

checkUsers();

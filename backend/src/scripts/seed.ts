import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Event from '../models/Event.js';
import Question from '../models/Question.js';
import dotenv from 'dotenv';

dotenv.config();

const seed = async () => {
  const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/event-app';
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB for seeding');

  // Clear data
  await User.deleteMany({});
  await Event.deleteMany({});
  await Question.deleteMany({});

  const superadminHash = await bcrypt.hash('superadmin', 10);
  const hostHash = await bcrypt.hash('host123', 10);
  const organizerHash = await bcrypt.hash('organizer123', 10);
  const participantHash = await bcrypt.hash('participant123', 10);

  // 1. Create Superadmin
  const superadmin = await User.create({
    email: 'superadmin@relay.local',
    password: superadminHash,
    userName: 'superadmin',
    firstName: 'Super',
    lastName: 'Admin',
    role: 'superadmin',
    isConfirmed: true,
  });

  // 2. Create Host
  const host = await User.create({
    email: 'host@relay.local',
    password: hostHash,
    userName: 'host_user',
    firstName: 'Host',
    lastName: 'User',
    role: 'host',
    isConfirmed: true,
  });

  // 3. Create Organizer
  const organizer = await User.create({
    email: 'organizer@relay.local',
    password: organizerHash,
    userName: 'organizer_user',
    firstName: 'Organizer',
    lastName: 'User',
    role: 'organizer',
    isConfirmed: true,
  });

  // 4. Create Participants
  const participant1 = await User.create({
    email: 'participant1@relay.local',
    password: participantHash,
    userName: 'participant1',
    firstName: 'Participant',
    lastName: 'One',
    role: 'participant',
    isConfirmed: true,
  });

  const participant2 = await User.create({
    email: 'participant2@relay.local',
    password: participantHash,
    userName: 'participant2',
    firstName: 'Participant',
    lastName: 'Two',
    role: 'participant',
    isConfirmed: true,
  });

  // 5. Create Events
  const event1 = await Event.create({
    title: 'Relay Tech Summit 2026',
    description: 'A grand summit for tech enthusiasts.',
    host: host._id,
    coHosts: [organizer._id],
    joinCode: '100001',
    isActive: true,
  });

  const event2 = await Event.create({
    title: 'Community Meetup',
    description: 'Monthly meetup for the local community.',
    host: organizer._id,
    joinCode: '100002',
    isActive: true,
  });

  // 6. Create Questions
  await Question.create({
    event: event1._id,
    user: participant1._id,
    userName: 'Participant One',
    content: 'What is the keynote topic?',
    isAnonymous: false,
  });

  await Question.create({
    event: event1._id,
    user: participant2._id,
    userName: 'Participant Two',
    content: 'Will there be a recording?',
    isAnonymous: true,
  });

  console.log('Seeding completed successfully!');
  console.log('Sample Users:');
  console.log('Superadmin: superadmin@relay.local / superadmin');
  console.log('Host: host@relay.local / host123');
  console.log('Organizer: organizer@relay.local / organizer123');
  console.log('Participant 1: participant1@relay.local / participant123');
  console.log('Participant 2: participant2@relay.local / participant123');
  
  process.exit();
};

seed();

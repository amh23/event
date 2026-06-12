import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { z } from 'zod';
import User from '../models/User';
import { sendConfirmationEmail, sendResetPasswordEmail } from '../services/emailService';

const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[a-z]/, 'Password must contain a lowercase letter')
    .regex(/[0-9]/, 'Password must contain a number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain a special character'),
  userName: z.string().min(1, 'Username is required'),
});

const generateToken = (id: string) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'secret', {
    expiresIn: '30d',
  });
};

export const register = async (req: Request, res: Response) => {
  try {
    const validation = registerSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ message: 'Validation failed', errors: validation.error.format() });
    }

    const { email, password, userName } = validation.data;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const confirmationToken = crypto.randomBytes(20).toString('hex');
    const confirmationTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    const userData = {
      email,
      password: hashedPassword,
      userName,
      confirmationToken,
      confirmationTokenExpires,
    };
    console.log('UserData:', userData);
    const user = await User.create(userData);
    console.log('User created:', user);

    try {
      await sendConfirmationEmail(email, confirmationToken);
    } catch (emailErr) {
      console.error('Failed to send confirmation email:', emailErr);
      // In development, we can log the token so we can still confirm manually
      console.log(`Confirmation link: ${process.env.FRONTEND_URL}/confirm/${confirmationToken}`);
    }

    res.status(201).json({
      message: 'User registered. Please check your email to confirm your account.',
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    console.log('Login attempt for:', email);
    
    const user = await User.findOne({ email });

    if (!user || !user.password) {
      console.log('User not found or no password');
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    console.log('Password match:', isMatch);
    
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (!user.isConfirmed) {
      return res.status(401).json({ message: 'Please confirm your email first' });
    }

    res.json({
      _id: user._id,
      email: user.email,
      userName: user.userName,
      token: generateToken(user._id as string),
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const confirmEmail = async (req: Request, res: Response) => {
  try {
    const { token } = req.params;
    console.log('Confirming email with token:', token);
    const user = await User.findOne({
      confirmationToken: token,
    });

    if (!user) {
      console.log('User not found with this token');
      return res.status(400).json({ message: 'Invalid or expired token' });
    }

    if (user.confirmationTokenExpires && user.confirmationTokenExpires < new Date()) {
      console.log('Token expired');
      return res.status(400).json({ message: 'Invalid or expired token' });
    }

    user.isConfirmed = true;
    user.confirmationToken = undefined;
    user.confirmationTokenExpires = undefined;
    await user.save();

    res.json({ message: 'Email confirmed successfully' });
  } catch (err) {
    console.error('Confirm email error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const forgetPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const token = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = token;
    user.resetPasswordExpires = new Date(Date.now() + 3600000); // 1 hour
    await user.save();

    await sendResetPasswordEmail(email, token);

    res.json({ message: 'Password reset link sent to your email' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired token' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: 'Password reset successful' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const resendConfirmation = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.isConfirmed) {
      return res.status(400).json({ message: 'Email already confirmed' });
    }

    // Rate limiting: 5 minutes
    const now = new Date();
    if (user.lastConfirmationResentAt && now.getTime() - user.lastConfirmationResentAt.getTime() < 5 * 60 * 1000) {
      const waitTime = Math.ceil((5 * 60 * 1000 - (now.getTime() - user.lastConfirmationResentAt.getTime())) / 1000 / 60);
      return res.status(429).json({ message: `Please wait ${waitTime} more minute(s) before resending.` });
    }

    const token = crypto.randomBytes(20).toString('hex');
    user.confirmationToken = token;
    user.confirmationTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    user.lastConfirmationResentAt = now;
    await user.save();

    await sendConfirmationEmail(email, token);

    res.json({ message: 'Confirmation email resent. Please check your inbox.' });
  } catch (err) {
    console.error('Resend error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

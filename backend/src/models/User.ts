import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  email: string;
  password?: string;
  userName: string;
  firstName?: string;
  lastName?: string;
  role: 'superadmin' | 'host' | 'organizer' | 'participant' | 'anonymous';
  googleId?: string;
  outlookId?: string;
  isConfirmed: boolean;
  confirmationToken?: string;
  confirmationTokenExpires?: Date;
  lastConfirmationResentAt?: Date;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String },
    userName: { type: String, required: true },
    firstName: { type: String },
    lastName: { type: String },
    role: { 
      type: String, 
      enum: ['superadmin', 'host', 'organizer', 'participant', 'anonymous'], 
      default: 'participant' 
    },
    googleId: { type: String },
    outlookId: { type: String },
    isConfirmed: { type: Boolean, default: false },
    confirmationToken: { type: String },
    confirmationTokenExpires: { type: Date },
    lastConfirmationResentAt: { type: Date },
    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model<IUser>('User', UserSchema);

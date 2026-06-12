import mongoose, { Schema, Document } from 'mongoose';

export interface IEvent extends Document {
  title: string;
  description: string;
  host: mongoose.Types.ObjectId;
  coHosts: mongoose.Types.ObjectId[];
  joinCode: string;
  qrCode?: string;
  isActive: boolean;
  isLocked: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const EventSchema: Schema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    host: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    coHosts: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    joinCode: { type: String, required: true, unique: true },
    qrCode: { type: String },
    isActive: { type: Boolean, default: true },
    isLocked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model<IEvent>('Event', EventSchema);

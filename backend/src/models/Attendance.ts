import mongoose, { Schema, Document } from 'mongoose';

export interface IAttendance extends Document {
  event: mongoose.Types.ObjectId;
  participantId: string; // Could be userId or socketId for anonymous
  joinedAt: Date;
  leftAt?: Date;
  isRegistered: boolean;
  user?: mongoose.Types.ObjectId;
}

const AttendanceSchema: Schema = new Schema(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    participantId: { type: String, required: true },
    joinedAt: { type: Date, default: Date.now },
    leftAt: { type: Date },
    isRegistered: { type: Boolean, default: false },
    user: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model<IAttendance>('Attendance', AttendanceSchema);

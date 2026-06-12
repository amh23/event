import mongoose, { Schema, Document } from 'mongoose';

export interface IQuestion extends Document {
  event: mongoose.Types.ObjectId;
  user?: mongoose.Types.ObjectId; // Optional for anonymous
  userName?: string; // For anonymous but named, or just display
  content: string;
  isAnonymous: boolean;
  upvotes: mongoose.Types.ObjectId[];
  downvotes: mongoose.Types.ObjectId[];
  isAnswered: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const QuestionSchema: Schema = new Schema(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    user: { type: Schema.Types.ObjectId, ref: 'User' },
    userName: { type: String },
    content: { type: String, required: true },
    isAnonymous: { type: Boolean, default: false },
    upvotes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    downvotes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    isAnswered: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model<IQuestion>('Question', QuestionSchema);

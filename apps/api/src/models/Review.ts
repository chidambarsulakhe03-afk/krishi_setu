import mongoose, { Document, Schema } from 'mongoose';

export interface IReviewDocument extends Document {
  authorId: mongoose.Types.ObjectId;
  authorName: string;
  targetType: 'product' | 'equipment' | 'expert';
  targetId: mongoose.Types.ObjectId;
  rating: number;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema = new Schema<IReviewDocument>(
  {
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    authorName: { type: String, required: true },
    targetType: {
      type: String,
      enum: ['product', 'equipment', 'expert'],
      required: true,
      index: true
    },
    targetId: { type: Schema.Types.ObjectId, required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

export const Review = mongoose.model<IReviewDocument>('Review', ReviewSchema);

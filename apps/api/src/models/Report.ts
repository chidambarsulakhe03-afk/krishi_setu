import mongoose, { Document, Schema } from 'mongoose';

export interface IReportDocument extends Document {
  reporterId: mongoose.Types.ObjectId;
  reporterName: string;
  targetType: 'product' | 'crop_listing' | 'equipment' | 'user' | 'expert';
  targetId: string;
  reason: string;
  details?: string;
  status: 'pending' | 'reviewed' | 'action_taken' | 'dismissed';
  adminNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ReportSchema = new Schema<IReportDocument>(
  {
    reporterId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    reporterName: { type: String, required: true },
    targetType: {
      type: String,
      enum: ['product', 'crop_listing', 'equipment', 'user', 'expert'],
      required: true,
      index: true
    },
    targetId: { type: String, required: true },
    reason: { type: String, required: true },
    details: { type: String },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'action_taken', 'dismissed'],
      default: 'pending',
      index: true
    },
    adminNotes: { type: String }
  },
  { timestamps: true }
);

export const Report = mongoose.model<IReportDocument>('Report', ReportSchema);

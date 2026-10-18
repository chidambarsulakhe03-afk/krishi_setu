import mongoose, { Document, Schema } from 'mongoose';

export interface INotificationDocument extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  message: string;
  type: 'offer' | 'order' | 'booking' | 'appointment' | 'diagnosis' | 'weather' | 'system';
  isRead: boolean;
  link?: string;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotificationDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['offer', 'order', 'booking', 'appointment', 'diagnosis', 'weather', 'system'],
      default: 'system',
      index: true
    },
    isRead: { type: Boolean, default: false, index: true },
    link: { type: String }
  },
  { timestamps: true }
);

export const Notification = mongoose.model<INotificationDocument>('Notification', NotificationSchema);

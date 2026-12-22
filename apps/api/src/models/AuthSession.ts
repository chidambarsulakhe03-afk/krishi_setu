import mongoose, { Document, Schema } from 'mongoose';

export interface IAuthSessionDocument extends Document {
  userId: mongoose.Types.ObjectId;
  tokenHash: string;
  deviceName: string;
  userAgent: string;
  ipAddress: string;
  lastActiveAt: Date;
  expiresAt: Date;
  revokedAt?: Date;
  createdAt: Date;
}

const AuthSessionSchema = new Schema<IAuthSessionDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tokenHash: { type: String, required: true, unique: true, sparse: true, select: false },
    deviceName: { type: String, required: true },
    userAgent: { type: String, default: '' },
    ipAddress: { type: String, default: '' },
    lastActiveAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
    revokedAt: { type: Date }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const AuthSession = mongoose.model<IAuthSessionDocument>('AuthSession', AuthSessionSchema);

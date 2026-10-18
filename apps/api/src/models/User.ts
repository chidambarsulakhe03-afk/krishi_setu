import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUserDocument extends Document {
  name: string;
  email: string;
  phone: string;
  password?: string;
  roles: ('farmer' | 'buyer' | 'seller' | 'expert' | 'admin')[];
  activeRole: 'farmer' | 'buyer' | 'seller' | 'expert' | 'admin';
  language: 'en' | 'kn';
  address: {
    village?: string;
    subDistrict?: string;
    district: string;
    state: string;
    pincode: string;
  };
  farmDetails?: {
    totalAcres?: number;
    primaryCrops?: string[];
    soilType?: string;
    irrigationSource?: 'borewell' | 'canal' | 'rainfed' | 'drip';
  };
  isVerified: boolean;
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

const UserSchema = new Schema<IUserDocument>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true, select: false },
    roles: {
      type: [String],
      enum: ['farmer', 'buyer', 'seller', 'expert', 'admin'],
      default: ['farmer']
    },
    activeRole: {
      type: String,
      enum: ['farmer', 'buyer', 'seller', 'expert', 'admin'],
      default: 'farmer'
    },
    language: { type: String, enum: ['en', 'kn'], default: 'en' },
    address: {
      village: { type: String, trim: true },
      subDistrict: { type: String, trim: true },
      district: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      pincode: { type: String, required: true, trim: true }
    },
    farmDetails: {
      totalAcres: { type: Number, default: 0 },
      primaryCrops: [{ type: String }],
      soilType: { type: String },
      irrigationSource: { type: String, enum: ['borewell', 'canal', 'rainfed', 'drip'], default: 'borewell' }
    },
    isVerified: { type: Boolean, default: false },
    avatarUrl: { type: String, default: '' }
  },
  { timestamps: true }
);

UserSchema.pre<IUserDocument>('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err: any) {
    next(err);
  }
});

UserSchema.methods.comparePassword = async function (candidate: string): Promise<boolean> {
  return bcrypt.compare(candidate, this.password);
};

export const User = mongoose.model<IUserDocument>('User', UserSchema);

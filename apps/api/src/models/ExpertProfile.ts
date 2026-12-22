import mongoose, { Document, Schema } from 'mongoose';

export interface IExpertProfileDocument extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  title: string;
  specialization: 'agronomist' | 'veterinarian' | 'soil_scientist' | 'horticulturist' | 'plant_pathologist' | 'irrigation_expert';
  qualification: string;
  experienceYears: number;
  languages: string[];
  consultationFee: number;
  rating: number;
  reviewsCount: number;
  availableDays: string[];
  bio: string;
  imageUrl?: string;
  credentialUrls: string[];
  verificationStatus: 'pending' | 'approved' | 'rejected';
  isVerified: boolean;
  hospitalOrClinicName?: string;
  location: {
    district: string;
    state: string;
    addressLine?: string;
    latitude?: number;
    longitude?: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const ExpertProfileSchema = new Schema<IExpertProfileDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    name: { type: String, required: true },
    title: { type: String, required: true },
    specialization: {
      type: String,
      required: true,
      enum: ['agronomist', 'veterinarian', 'soil_scientist', 'horticulturist', 'plant_pathologist', 'irrigation_expert'],
      index: true
    },
    qualification: { type: String, required: true },
    experienceYears: { type: Number, required: true, min: 0 },
    languages: [{ type: String }],
    consultationFee: { type: Number, required: true, default: 0 },
    rating: { type: Number, default: 4.9 },
    reviewsCount: { type: Number, default: 0 },
    availableDays: [{ type: String }],
    bio: { type: String, required: true },
    imageUrl: { type: String },
    credentialUrls: [{ type: String }],
    verificationStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
    isVerified: { type: Boolean, default: false, index: true },
    hospitalOrClinicName: { type: String },
    location: {
      district: { type: String, required: true },
      state: { type: String, required: true },
      addressLine: { type: String },
      latitude: { type: Number },
      longitude: { type: Number }
    }
  },
  { timestamps: true }
);

export const ExpertProfile = mongoose.model<IExpertProfileDocument>('ExpertProfile', ExpertProfileSchema);

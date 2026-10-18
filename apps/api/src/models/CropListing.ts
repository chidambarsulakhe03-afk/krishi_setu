import mongoose, { Document, Schema } from 'mongoose';

export interface ICropListingDocument extends Document {
  farmerId: mongoose.Types.ObjectId;
  farmerName: string;
  farmerPhone: string;
  cropName: string;
  variety?: string;
  quantityQuintals: number;
  availableQuantityQuintals: number;
  expectedPricePerQuintal: number;
  qualityGrade: 'Grade A (Premium)' | 'Grade B (Standard)' | 'Grade C (Commercial)';
  moisturePercentage?: number;
  harvestDate: string;
  location: {
    village?: string;
    taluk?: string;
    district: string;
    state: string;
  };
  images: string[];
  status: 'active' | 'negotiating' | 'sold' | 'withdrawn';
  description?: string;
  totalOffersCount: number;
  highestOfferPerQuintal?: number;
  createdAt: Date;
  updatedAt: Date;
}

const CropListingSchema = new Schema<ICropListingDocument>(
  {
    farmerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    farmerName: { type: String, required: true },
    farmerPhone: { type: String, required: true },
    cropName: { type: String, required: true, trim: true, index: true },
    variety: { type: String, trim: true },
    quantityQuintals: { type: Number, required: true, min: 1 },
    availableQuantityQuintals: { type: Number, required: true, min: 0 },
    expectedPricePerQuintal: { type: Number, required: true, min: 100 },
    qualityGrade: {
      type: String,
      enum: ['Grade A (Premium)', 'Grade B (Standard)', 'Grade C (Commercial)'],
      default: 'Grade A (Premium)'
    },
    moisturePercentage: { type: Number, min: 0, max: 100 },
    harvestDate: { type: String, required: true },
    location: {
      village: { type: String },
      taluk: { type: String },
      district: { type: String, required: true, index: true },
      state: { type: String, required: true, index: true }
    },
    images: [{ type: String }],
    status: {
      type: String,
      enum: ['active', 'negotiating', 'sold', 'withdrawn'],
      default: 'active',
      index: true
    },
    description: { type: String },
    totalOffersCount: { type: Number, default: 0 },
    highestOfferPerQuintal: { type: Number, default: 0 }
  },
  { timestamps: true }
);

CropListingSchema.index({ cropName: 'text', description: 'text' });

export const CropListing = mongoose.model<ICropListingDocument>('CropListing', CropListingSchema);

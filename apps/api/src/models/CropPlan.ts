import mongoose, { Document, Schema } from 'mongoose';

export interface ICropPlanDocument extends Document {
  farmerId: mongoose.Types.ObjectId;
  cropName: string;
  season: 'Kharif' | 'Rabi' | 'Zaid';
  fieldSizeAcres: number;
  sowingDate: string;
  expectedHarvestDate: string;
  estimatedYieldQuintals?: number;
  expectedPricePerQuintal?: number;
  expenses: Array<{
    category: 'seeds' | 'fertilizer' | 'labour' | 'machinery' | 'irrigation' | 'other';
    description: string;
    amount: number;
    date: string;
  }>;
  activities: Array<{
    title: string;
    notes?: string;
    date: string;
  }>;
  reminders: Array<{
    title: string;
    description: string;
    dueDate: string;
    priority: 'low' | 'medium' | 'high';
    isCompleted: boolean;
    category: 'irrigation' | 'fertilizer' | 'pest_watch' | 'harvest' | 'weeding';
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const CropPlanSchema = new Schema<ICropPlanDocument>(
  {
    farmerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    cropName: { type: String, required: true },
    season: { type: String, enum: ['Kharif', 'Rabi', 'Zaid'], required: true },
    fieldSizeAcres: { type: Number, required: true },
    sowingDate: { type: String, required: true },
    expectedHarvestDate: { type: String, required: true },
    estimatedYieldQuintals: { type: Number, min: 0 },
    expectedPricePerQuintal: { type: Number, min: 0 },
    expenses: [
      {
        category: { type: String, enum: ['seeds', 'fertilizer', 'labour', 'machinery', 'irrigation', 'other'], default: 'other' },
        description: { type: String, required: true, trim: true },
        amount: { type: Number, required: true, min: 0 },
        date: { type: String, required: true }
      }
    ],
    activities: [
      {
        title: { type: String, required: true, trim: true },
        notes: { type: String, trim: true },
        date: { type: String, required: true }
      }
    ],
    reminders: [
      {
        title: { type: String, required: true },
        description: { type: String, required: true },
        dueDate: { type: String, required: true },
        priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
        isCompleted: { type: Boolean, default: false },
        category: {
          type: String,
          enum: ['irrigation', 'fertilizer', 'pest_watch', 'harvest', 'weeding'],
          default: 'irrigation'
        }
      }
    ]
  },
  { timestamps: true }
);

export const CropPlan = mongoose.model<ICropPlanDocument>('CropPlan', CropPlanSchema);

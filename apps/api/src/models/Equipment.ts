import mongoose, { Document, Schema } from 'mongoose';

export interface IEquipmentDocument extends Document {
  ownerId: mongoose.Types.ObjectId;
  ownerName: string;
  ownerPhone?: string;
  title: string;
  type: 'tractor' | 'rotavator' | 'harvester' | 'drone_sprayer' | 'power_tiller' | 'seed_drill' | 'thresher' | 'laser_leveler';
  machineModel: string;
  horsePower?: number;
  rate: number;
  pricingType: 'hourly' | 'daily' | 'per_acre';
  includesOperator: boolean;
  fuelCostIncluded: boolean;
  location: {
    village?: string;
    district: string;
    state: string;
    latitude?: number;
    longitude?: number;
  };
  operationalRadiusKm: number;
  imageUrl: string;
  isAvailable: boolean;
  cancellationPolicy: string;
  rating: number;
  totalBookings: number;
  createdAt: Date;
  updatedAt: Date;
}

const EquipmentSchema = new Schema<IEquipmentDocument>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    ownerName: { type: String, required: true },
    ownerPhone: { type: String, select: false },
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      required: true,
      enum: ['tractor', 'rotavator', 'harvester', 'drone_sprayer', 'power_tiller', 'seed_drill', 'thresher', 'laser_leveler'],
      index: true
    },
    machineModel: { type: String, required: true },
    horsePower: { type: Number },
    rate: { type: Number, required: true, min: 1 },
    pricingType: {
      type: String,
      enum: ['hourly', 'daily', 'per_acre'],
      default: 'hourly'
    },
    includesOperator: { type: Boolean, default: true },
    fuelCostIncluded: { type: Boolean, default: false },
    location: {
      village: { type: String },
      district: { type: String, required: true, index: true },
      state: { type: String, required: true, index: true },
      latitude: { type: Number },
      longitude: { type: Number }
    },
    operationalRadiusKm: { type: Number, default: 25 },
    imageUrl: { type: String, required: true },
    isAvailable: { type: Boolean, default: true, index: true },
    cancellationPolicy: { type: String, default: 'Free cancellation up to 24 hours prior to scheduled start.' },
    rating: { type: Number, default: 4.9 },
    totalBookings: { type: Number, default: 0 }
  },
  { timestamps: true }
);

EquipmentSchema.index({ title: 'text', machineModel: 'text' });

export const Equipment = mongoose.model<IEquipmentDocument>('Equipment', EquipmentSchema);

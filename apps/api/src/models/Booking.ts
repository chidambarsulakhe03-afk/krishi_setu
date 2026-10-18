import mongoose, { Document, Schema } from 'mongoose';

export interface IBookingDocument extends Document {
  equipmentId: mongoose.Types.ObjectId;
  equipmentTitle: string;
  equipmentType: string;
  ownerId: mongoose.Types.ObjectId;
  ownerName: string;
  ownerPhone: string;
  farmerId: mongoose.Types.ObjectId;
  farmerName: string;
  farmerPhone: string;
  startDate: string;
  endDate: string;
  durationUnits: number;
  totalAmount: number;
  workLocation: {
    village?: string;
    district: string;
    state: string;
  };
  cropType?: string;
  status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBookingDocument>(
  {
    equipmentId: { type: Schema.Types.ObjectId, ref: 'Equipment', required: true, index: true },
    equipmentTitle: { type: String, required: true },
    equipmentType: { type: String, required: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    ownerName: { type: String, required: true },
    ownerPhone: { type: String, required: true },
    farmerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    farmerName: { type: String, required: true },
    farmerPhone: { type: String, required: true },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    durationUnits: { type: Number, required: true, min: 1 },
    totalAmount: { type: Number, required: true, min: 0 },
    workLocation: {
      village: { type: String },
      district: { type: String, required: true },
      state: { type: String, required: true }
    },
    cropType: { type: String },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'active', 'completed', 'cancelled'],
      default: 'pending',
      index: true
    },
    notes: { type: String }
  },
  { timestamps: true }
);

export const Booking = mongoose.model<IBookingDocument>('Booking', BookingSchema);

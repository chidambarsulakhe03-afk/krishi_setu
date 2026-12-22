import mongoose, { Document, Schema } from 'mongoose';

export interface IOfferDocument extends Document {
  listingId: mongoose.Types.ObjectId;
  cropName: string;
  buyerId: mongoose.Types.ObjectId;
  buyerName: string;
  buyerPhone?: string;
  buyerCompany?: string;
  offeredPricePerQuintal: number;
  quantityRequestedQuintals: number;
  totalOfferAmount: number;
  proposedPickupDate?: string;
  message?: string;
  status: 'pending' | 'accepted' | 'rejected' | 'countered';
  farmerResponseNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OfferSchema = new Schema<IOfferDocument>(
  {
    listingId: { type: Schema.Types.ObjectId, ref: 'CropListing', required: true, index: true },
    cropName: { type: String, required: true },
    buyerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    buyerName: { type: String, required: true },
    buyerPhone: { type: String, select: false },
    buyerCompany: { type: String },
    offeredPricePerQuintal: { type: Number, required: true, min: 100 },
    quantityRequestedQuintals: { type: Number, required: true, min: 1 },
    totalOfferAmount: { type: Number, required: true },
    proposedPickupDate: { type: String },
    message: { type: String },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'countered'],
      default: 'pending',
      index: true
    },
    farmerResponseNote: { type: String }
  },
  { timestamps: true }
);

export const Offer = mongoose.model<IOfferDocument>('Offer', OfferSchema);

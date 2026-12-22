import mongoose, { Document, Schema } from 'mongoose';

export interface IProductDocument extends Document {
  sellerId: mongoose.Types.ObjectId;
  sellerName: string;
  sellerPhone?: string;
  title: string;
  description: string;
  category: 'seeds' | 'fertilizers' | 'pesticides' | 'tools' | 'irrigation' | 'organic_inputs';
  brand: string;
  price: number;
  discountPrice?: number;
  unit: string;
  stockQuantity: number;
  minOrderQuantity: number;
  imageUrl: string;
  specifications: Map<string, string>;
  isOrganicCertified: boolean;
  rating: number;
  numReviews: number;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProductDocument>(
  {
    sellerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sellerName: { type: String, required: true },
    sellerPhone: { type: String, select: false },
    title: { type: String, required: true, trim: true, index: true },
    description: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: ['seeds', 'fertilizers', 'pesticides', 'tools', 'irrigation', 'organic_inputs'],
      index: true
    },
    brand: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, min: 0 },
    unit: { type: String, required: true, default: 'kg' },
    stockQuantity: { type: Number, required: true, min: 0, default: 0 },
    minOrderQuantity: { type: Number, required: true, default: 1 },
    imageUrl: { type: String, required: true },
    specifications: { type: Map, of: String, default: {} },
    isOrganicCertified: { type: Boolean, default: false },
    rating: { type: Number, default: 4.8 },
    numReviews: { type: Number, default: 0 },
    isAvailable: { type: Boolean, default: true }
  },
  { timestamps: true }
);

ProductSchema.index({ title: 'text', description: 'text', brand: 'text' });

export const Product = mongoose.model<IProductDocument>('Product', ProductSchema);

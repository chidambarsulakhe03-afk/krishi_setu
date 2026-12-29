import mongoose, { Document, Schema } from 'mongoose';

export interface IOrderDocument extends Document {
  buyerId: mongoose.Types.ObjectId;
  buyerName: string;
  buyerPhone?: string;
  items: Array<{
    productId: mongoose.Types.ObjectId;
    sellerId: mongoose.Types.ObjectId;
    title: string;
    price: number;
    quantity: number;
    unit: string;
    imageUrl: string;
  }>;
  totalAmount: number;
  shippingAddress: {
    village?: string;
    district: string;
    state: string;
    pincode: string;
  };
  paymentMethod: 'cash_on_delivery' | 'upi_on_delivery' | 'direct_bank_transfer';
  status: 'placed' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  meetingRequest?: { requested: boolean; date?: string; time?: string; location?: string; status: 'not_requested' | 'requested' | 'confirmed' | 'declined' };
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrderDocument>(
  {
    buyerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    buyerName: { type: String, required: true },
    buyerPhone: { type: String, select: false },
    items: [
      {
        productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
        sellerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        title: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true, min: 1 },
        unit: { type: String, required: true },
        imageUrl: { type: String, default: '' }
      }
    ],
    totalAmount: { type: Number, required: true },
    shippingAddress: {
      village: { type: String },
      district: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true }
    },
    paymentMethod: {
      type: String,
      enum: ['cash_on_delivery', 'upi_on_delivery', 'direct_bank_transfer'],
      default: 'cash_on_delivery'
    },
    status: {
      type: String,
      enum: ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled'],
      default: 'placed',
      index: true
    },
    meetingRequest: {
      requested: { type: Boolean, default: false },
      date: { type: String },
      time: { type: String },
      location: { type: String },
      status: { type: String, enum: ['not_requested', 'requested', 'confirmed', 'declined'], default: 'not_requested' }
    }
  },
  { timestamps: true }
);

export const Order = mongoose.model<IOrderDocument>('Order', OrderSchema);

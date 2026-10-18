export type ProductCategory = 
  | 'seeds'
  | 'fertilizers'
  | 'pesticides'
  | 'tools'
  | 'irrigation'
  | 'organic_inputs';

export interface IProduct {
  _id: string;
  sellerId: string;
  sellerName: string;
  sellerPhone?: string;
  title: string;
  description: string;
  category: ProductCategory;
  brand: string;
  price: number;
  discountPrice?: number;
  unit: string; // e.g. "kg", "bag (50kg)", "litre", "piece"
  stockQuantity: number;
  minOrderQuantity: number;
  imageUrl: string;
  specifications: Record<string, string>;
  isOrganicCertified: boolean;
  rating: number;
  numReviews: number;
  createdAt: string;
  updatedAt: string;
}

export interface IOrderItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  unit: string;
  imageUrl: string;
}

export type OrderStatus = 'placed' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface IOrder {
  _id: string;
  buyerId: string;
  buyerName: string;
  buyerPhone: string;
  items: IOrderItem[];
  totalAmount: number;
  shippingAddress: {
    village?: string;
    district: string;
    state: string;
    pincode: string;
  };
  paymentMethod: 'cash_on_delivery' | 'upi_on_delivery' | 'direct_bank_transfer';
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

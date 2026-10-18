export type CropQualityGrade = 'Grade A (Premium)' | 'Grade B (Standard)' | 'Grade C (Commercial)';

export type CropListingStatus = 'active' | 'negotiating' | 'sold' | 'withdrawn';

export interface ICropListing {
  _id: string;
  farmerId: string;
  farmerName: string;
  farmerPhone: string;
  cropName: string;
  variety?: string;
  quantityQuintals: number;
  availableQuantityQuintals: number;
  expectedPricePerQuintal: number;
  qualityGrade: CropQualityGrade;
  moisturePercentage?: number;
  harvestDate: string;
  location: {
    village?: string;
    taluk?: string;
    district: string;
    state: string;
  };
  images: string[];
  status: CropListingStatus;
  description?: string;
  totalOffersCount: number;
  highestOfferPerQuintal?: number;
  createdAt: string;
  updatedAt: string;
}

export type OfferStatus = 'pending' | 'accepted' | 'rejected' | 'countered';

export interface IOffer {
  _id: string;
  listingId: string;
  cropName: string;
  buyerId: string;
  buyerName: string;
  buyerPhone: string;
  buyerCompany?: string;
  offeredPricePerQuintal: number;
  quantityRequestedQuintals: number;
  totalOfferAmount: number;
  proposedPickupDate?: string;
  message?: string;
  status: OfferStatus;
  farmerResponseNote?: string;
  createdAt: string;
  updatedAt: string;
}

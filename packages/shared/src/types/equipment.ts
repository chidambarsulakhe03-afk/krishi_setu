export type EquipmentType = 
  | 'tractor'
  | 'rotavator'
  | 'harvester'
  | 'drone_sprayer'
  | 'power_tiller'
  | 'seed_drill'
  | 'thresher'
  | 'laser_leveler';

export type EquipmentPricingType = 'hourly' | 'daily' | 'per_acre';

export interface IEquipment {
  _id: string;
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  title: string;
  type: EquipmentType;
  machineModel: string;
  horsePower?: number;
  rate: number;
  pricingType: EquipmentPricingType;
  includesOperator: boolean;
  fuelCostIncluded: boolean;
  location: {
    village?: string;
    district: string;
    state: string;
  };
  operationalRadiusKm: number;
  imageUrl: string;
  isAvailable: boolean;
  cancellationPolicy: string;
  rating: number;
  totalBookings: number;
  createdAt: string;
  updatedAt: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled';

export interface IBooking {
  _id: string;
  equipmentId: string;
  equipmentTitle: string;
  equipmentType: EquipmentType;
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  farmerId: string;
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
  status: BookingStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

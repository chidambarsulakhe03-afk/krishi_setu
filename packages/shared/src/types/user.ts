export type UserRole = 'farmer' | 'buyer' | 'seller' | 'expert' | 'admin';

export interface IUserAddress {
  village?: string;
  subDistrict?: string;
  district: string;
  state: string;
  pincode: string;
}

export interface IUser {
  _id: string;
  name: string;
  email: string;
  phone: string;
  roles: UserRole[];
  activeRole: UserRole;
  language: 'en' | 'kn';
  address: IUserAddress;
  farmDetails?: {
    totalAcres?: number;
    primaryCrops?: string[];
    soilType?: string;
    irrigationSource?: 'borewell' | 'canal' | 'rainfed' | 'drip';
  };
  isVerified: boolean;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IAuthResponse {
  token: string;
  user: IUser;
}

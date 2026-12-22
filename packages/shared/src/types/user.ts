import type { SupportedLanguage } from '../translations';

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
  uniqueId?: string;
  email: string;
  phone: string;
  roles: UserRole[];
  activeRole: UserRole;
  language: SupportedLanguage;
  address: IUserAddress;
  farmDetails?: {
    totalAcres?: number;
    primaryCrops?: string[];
    soilType?: string;
    irrigationSource?: 'borewell' | 'canal' | 'rainfed' | 'drip';
  };
  isVerified: boolean;
  isActive?: boolean;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IAuthResponse {
  token: string;
  user: IUser;
}

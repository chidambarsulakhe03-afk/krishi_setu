export type ExpertSpecialization = 
  | 'agronomist'
  | 'veterinarian'
  | 'soil_scientist'
  | 'horticulturist'
  | 'plant_pathologist'
  | 'irrigation_expert';

export interface IExpertProfile {
  _id: string;
  userId: string;
  name: string;
  title: string;
  specialization: ExpertSpecialization;
  qualification: string;
  experienceYears: number;
  languages: string[];
  consultationFee: number;
  rating: number;
  reviewsCount: number;
  availableDays: string[];
  bio: string;
  imageUrl?: string;
  isVerified: boolean;
  hospitalOrClinicName?: string;
  location: {
    district: string;
    state: string;
    addressLine?: string;
    latitude?: number;
    longitude?: number;
  };
  createdAt: string;
  updatedAt: string;
}

export type AppointmentStatus = 'requested' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';

export interface IAppointment {
  _id: string;
  expertId: string;
  expertName: string;
  expertSpecialization: ExpertSpecialization;
  farmerId: string;
  farmerName: string;
  subject: string;
  description: string;
  cropOrAnimalDetails: {
    category: 'crop' | 'livestock';
    name: string; // e.g. "Tomato", "Dairy Cow", "Paddy"
    ageOrStage?: string;
    symptomsDescription: string;
  };
  preferredDate: string;
  preferredTimeSlot: string;
  status: AppointmentStatus;
  prescriptionOrAdvice?: string;
  doctorNotes?: string;
  recommendedSupplies?: string[];
  attachments?: string[];
  createdAt: string;
  updatedAt: string;
}

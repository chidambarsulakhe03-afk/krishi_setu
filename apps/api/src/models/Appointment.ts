import mongoose, { Document, Schema } from 'mongoose';

export interface IAppointmentDocument extends Document {
  expertId: mongoose.Types.ObjectId;
  expertName: string;
  expertSpecialization: string;
  farmerId: mongoose.Types.ObjectId;
  farmerName: string;
  farmerPhone?: string;
  subject: string;
  description: string;
  cropOrAnimalDetails: {
    category: 'crop' | 'livestock';
    name: string;
    ageOrStage?: string;
    symptomsDescription: string;
  };
  preferredDate: string;
  preferredTimeSlot: string;
  meetingMode: 'online' | 'in_person';
  meetingLocation?: string;
  status: 'requested' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  prescriptionOrAdvice?: string;
  doctorNotes?: string;
  recommendedSupplies?: string[];
  attachments?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const AppointmentSchema = new Schema<IAppointmentDocument>(
  {
    expertId: { type: Schema.Types.ObjectId, ref: 'ExpertProfile', required: true, index: true },
    expertName: { type: String, required: true },
    expertSpecialization: { type: String, required: true },
    farmerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    farmerName: { type: String, required: true },
    farmerPhone: { type: String, select: false },
    subject: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    cropOrAnimalDetails: {
      category: { type: String, enum: ['crop', 'livestock'], required: true },
      name: { type: String, required: true },
      ageOrStage: { type: String },
      symptomsDescription: { type: String, required: true }
    },
    preferredDate: { type: String, required: true },
    preferredTimeSlot: { type: String, required: true },
    meetingMode: { type: String, enum: ['online', 'in_person'], default: 'online' },
    meetingLocation: { type: String, trim: true },
    status: {
      type: String,
      enum: ['requested', 'confirmed', 'in_progress', 'completed', 'cancelled'],
      default: 'requested',
      index: true
    },
    prescriptionOrAdvice: { type: String },
    doctorNotes: { type: String },
    recommendedSupplies: [{ type: String }],
    attachments: [{ type: String }]
  },
  { timestamps: true }
);

export const Appointment = mongoose.model<IAppointmentDocument>('Appointment', AppointmentSchema);

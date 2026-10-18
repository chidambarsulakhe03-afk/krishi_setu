import mongoose, { Document, Schema } from 'mongoose';

export interface IDiagnosisDocument extends Document {
  farmerId: mongoose.Types.ObjectId;
  cropName: string;
  imageUrl: string;
  predictedDisease: string;
  confidenceScore: number;
  isDiseaseDetected: boolean;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  details: {
    diseaseName: string;
    scientificName?: string;
    crop: string;
    confidence: number;
    severity: string;
    symptoms: string[];
    organicRemedies: string[];
    recommendedChemicalActions: string[];
    preventiveMeasures: string[];
    warningNotice: string;
  };
  consultationSuggested: boolean;
  expertConsultationId?: mongoose.Types.ObjectId;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const DiagnosisSchema = new Schema<IDiagnosisDocument>(
  {
    farmerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    cropName: { type: String, required: true, trim: true },
    imageUrl: { type: String, required: true },
    predictedDisease: { type: String, required: true },
    confidenceScore: { type: Number, required: true },
    isDiseaseDetected: { type: Boolean, required: true },
    severity: {
      type: String,
      enum: ['low', 'moderate', 'high', 'critical'],
      default: 'moderate'
    },
    details: {
      diseaseName: { type: String, required: true },
      scientificName: { type: String },
      crop: { type: String, required: true },
      confidence: { type: Number, required: true },
      severity: { type: String, required: true },
      symptoms: [{ type: String }],
      organicRemedies: [{ type: String }],
      recommendedChemicalActions: [{ type: String }],
      preventiveMeasures: [{ type: String }],
      warningNotice: { type: String }
    },
    consultationSuggested: { type: Boolean, default: false },
    expertConsultationId: { type: Schema.Types.ObjectId, ref: 'Appointment' },
    notes: { type: String }
  },
  { timestamps: true }
);

export const Diagnosis = mongoose.model<IDiagnosisDocument>('Diagnosis', DiagnosisSchema);

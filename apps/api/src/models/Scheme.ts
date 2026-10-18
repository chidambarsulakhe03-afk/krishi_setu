import mongoose, { Document, Schema } from 'mongoose';

export interface ISchemeDocument extends Document {
  code: string;
  name: string;
  kannadaName?: string;
  category: 'direct_benefit' | 'crop_insurance' | 'credit_loan' | 'irrigation_infra' | 'soil_organic';
  sponsoringBody: 'Central Government' | 'State Government' | 'NABARD';
  targetBeneficiaries: string;
  shortDescription: string;
  detailedBenefits: string[];
  eligibilityCriteria: string[];
  requiredDocuments: string[];
  applicationMode: 'Online Portal' | 'Gram Panchayat / CSC' | 'District Agricultural Office' | 'Bank Branch';
  officialPortalUrl: string;
  tollFreeHelpline?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SchemeSchema = new Schema<ISchemeDocument>(
  {
    code: { type: String, required: true, unique: true, uppercase: true },
    name: { type: String, required: true },
    kannadaName: { type: String },
    category: {
      type: String,
      required: true,
      enum: ['direct_benefit', 'crop_insurance', 'credit_loan', 'irrigation_infra', 'soil_organic'],
      index: true
    },
    sponsoringBody: {
      type: String,
      enum: ['Central Government', 'State Government', 'NABARD'],
      default: 'Central Government'
    },
    targetBeneficiaries: { type: String, required: true },
    shortDescription: { type: String, required: true },
    detailedBenefits: [{ type: String }],
    eligibilityCriteria: [{ type: String }],
    requiredDocuments: [{ type: String }],
    applicationMode: {
      type: String,
      enum: ['Online Portal', 'Gram Panchayat / CSC', 'District Agricultural Office', 'Bank Branch'],
      default: 'Online Portal'
    },
    officialPortalUrl: { type: String, required: true },
    tollFreeHelpline: { type: String },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

SchemeSchema.index({ name: 'text', shortDescription: 'text' });

export const Scheme = mongoose.model<ISchemeDocument>('Scheme', SchemeSchema);

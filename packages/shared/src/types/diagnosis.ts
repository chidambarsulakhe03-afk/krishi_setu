export interface IDiseaseInfo {
  diseaseName: string;
  scientificName?: string;
  crop: string;
  confidence: number;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  symptoms: string[];
  organicRemedies: string[];
  recommendedChemicalActions: string[];
  preventiveMeasures: string[];
  warningNotice: string;
}

export interface ICropDiagnosis {
  _id: string;
  farmerId: string;
  cropName: string;
  imageUrl: string;
  predictedDisease: string;
  confidenceScore: number;
  isDiseaseDetected: boolean;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  details: IDiseaseInfo;
  consultationSuggested: boolean;
  expertConsultationId?: string;
  createdAt: string;
  notes?: string;
}

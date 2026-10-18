export interface IGovScheme {
  _id: string;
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
}

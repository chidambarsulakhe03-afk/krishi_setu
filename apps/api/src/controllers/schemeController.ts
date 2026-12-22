import { Request, Response } from 'express';
import { Scheme } from '../models/Scheme';

const fallbackSchemes = [
  {
    _id: 'pm-kisan', code: 'PM-KISAN', name: 'Pradhan Mantri Kisan Samman Nidhi',
    kannadaName: 'ಪ್ರಧಾನ ಮಂತ್ರಿ ಕಿಸಾನ್ ಸಮ್ಮಾನ್ ನಿಧಿ', category: 'direct_benefit',
    sponsoringBody: 'Central Government', targetBeneficiaries: 'Eligible landholding farmer families',
    shortDescription: '₹6,000 per year in three direct installments of ₹2,000 through DBT.',
    detailedBenefits: ['Three annual installments', 'Direct bank transfer', 'Aadhaar-linked NPCI payment'],
    eligibilityCriteria: ['Own cultivable land as per state records', 'Not excluded as an institutional landholder or income-tax payer'],
    requiredDocuments: ['Aadhaar card', 'Land ownership record', 'Bank account passbook'],
    applicationMode: 'Online Portal', officialPortalUrl: 'https://pmkisan.gov.in', tollFreeHelpline: '155261'
  },
  {
    _id: 'pmfby', code: 'PMFBY', name: 'Pradhan Mantri Fasal Bima Yojana',
    category: 'crop_insurance', sponsoringBody: 'Central Government',
    targetBeneficiaries: 'Farmers growing notified crops',
    shortDescription: 'Low-premium crop insurance for loss from natural calamities, pests and diseases.',
    detailedBenefits: ['2% premium for Kharif crops', '1.5% premium for Rabi crops', 'Post-harvest loss cover'],
    eligibilityCriteria: ['Loanee and non-loanee farmers', 'Sharecroppers and tenant farmers'],
    requiredDocuments: ['Aadhaar', 'Land record or tenancy agreement', 'Bank passbook'],
    applicationMode: 'Online Portal', officialPortalUrl: 'https://pmfby.gov.in', tollFreeHelpline: '1800-180-1551'
  },
  {
    _id: 'kcc', code: 'KCC', name: 'Kisan Credit Card',
    category: 'credit_loan', sponsoringBody: 'Central Government',
    targetBeneficiaries: 'Farmers, tenant farmers, dairy and fisheries workers',
    shortDescription: 'Flexible institutional credit for crop and allied farming needs at subsidized interest.',
    detailedBenefits: ['Short-term working capital', 'Repayment-linked interest subvention', 'No collateral for eligible small loans'],
    eligibilityCriteria: ['Owner cultivator or tenant farmer', 'Joint Liability Groups and eligible SHGs'],
    requiredDocuments: ['Identity proof', 'Land or tenancy records', 'Photographs and bank documents'],
    applicationMode: 'Bank Branch', officialPortalUrl: 'https://www.myscheme.gov.in/schemes/kcc', tollFreeHelpline: '1800-115-526'
  },
  {
    _id: 'shc', code: 'SHC', name: 'Soil Health Card Scheme',
    category: 'soil_organic', sponsoringBody: 'Central Government',
    targetBeneficiaries: 'All farmers',
    shortDescription: 'Periodic soil testing and crop-wise fertilizer recommendations.',
    detailedBenefits: ['Tests key soil nutrients', 'Reduces excess fertilizer spending', 'Issued every two years'],
    eligibilityCriteria: ['All Indian farmers'],
    requiredDocuments: ['Aadhaar', 'Land or survey number'],
    applicationMode: 'District Agricultural Office', officialPortalUrl: 'https://soilhealth.dac.gov.in', tollFreeHelpline: '011-23381012'
  },
  {
    _id: 'pmksy', code: 'PMKSY', name: 'Pradhan Mantri Krishi Sinchai Yojana',
    category: 'irrigation_infra', sponsoringBody: 'Central Government',
    targetBeneficiaries: 'Farmers adopting micro-irrigation and efficient water use',
    shortDescription: 'Expands assured irrigation and promotes "per drop, more crop" micro-irrigation systems.',
    detailedBenefits: ['Drip and sprinkler support', 'Farm water storage support', 'Community irrigation infrastructure'],
    eligibilityCriteria: ['Eligible farmer or farmer group as defined by the state'],
    requiredDocuments: ['Aadhaar', 'Land record', 'Project estimate or vendor quotation'],
    applicationMode: 'District Agricultural Office', officialPortalUrl: 'https://pmksy.gov.in', tollFreeHelpline: '1800-180-1551'
  },
  {
    _id: 'aif', code: 'AIF', name: 'Agriculture Infrastructure Fund',
    category: 'irrigation_infra', sponsoringBody: 'Central Government',
    targetBeneficiaries: 'Farmers, FPOs, PACS and agri entrepreneurs',
    shortDescription: 'Medium and long-term financing for post-harvest and community farm infrastructure.',
    detailedBenefits: ['Interest subvention', 'Credit guarantee support', 'Warehouses, cold chains and processing units'],
    eligibilityCriteria: ['Eligible farmer, FPO, cooperative, startup or agri entrepreneur'],
    requiredDocuments: ['Business plan', 'Identity and address proof', 'Bank and project documents'],
    applicationMode: 'Bank Branch', officialPortalUrl: 'https://agriinfra.dac.gov.in', tollFreeHelpline: '011-23382012'
  },
  {
    _id: 'smam', code: 'SMAM', name: 'Sub-Mission on Agricultural Mechanization',
    category: 'irrigation_infra', sponsoringBody: 'Central Government',
    targetBeneficiaries: 'Small and marginal farmers and rural machinery users',
    shortDescription: 'Subsidies for tractors and modern farm machinery through state and Custom Hiring Centres.',
    detailedBenefits: ['Equipment purchase subsidy', 'Custom Hiring Centre support', 'Training and demonstrations'],
    eligibilityCriteria: ['Eligible farmer as specified by state programme guidelines'],
    requiredDocuments: ['Aadhaar', 'Land record', 'Category certificate if applicable'],
    applicationMode: 'District Agricultural Office', officialPortalUrl: 'https://agrimachinery.nic.in', tollFreeHelpline: '1800-180-1551'
  },
  {
    _id: 'pkvy', code: 'PKVY', name: 'Paramparagat Krishi Vikas Yojana',
    category: 'soil_organic', sponsoringBody: 'Central Government',
    targetBeneficiaries: 'Farmers adopting organic and natural farming',
    shortDescription: 'Cluster-based organic farming support, certification assistance and market linkage.',
    detailedBenefits: ['Organic input support', 'Participatory certification', 'Training and cluster assistance'],
    eligibilityCriteria: ['Farmer groups and organic farming clusters'],
    requiredDocuments: ['Aadhaar', 'Land record', 'Farmer group or cluster details'],
    applicationMode: 'District Agricultural Office', officialPortalUrl: 'https://pgsindia-ncof.gov.in', tollFreeHelpline: '011-25842183'
  },
  {
    _id: 'enam', code: 'e-NAM', name: 'National Agriculture Market',
    category: 'irrigation_infra', sponsoringBody: 'Central Government',
    targetBeneficiaries: 'Farmers and registered produce buyers',
    shortDescription: 'An online trading platform linking participating APMCs for transparent produce marketing.',
    detailedBenefits: ['Unified online market', 'Transparent price discovery', 'Farmer gate and warehouse trading'],
    eligibilityCriteria: ['Farmers and traders registered with participating markets'],
    requiredDocuments: ['Aadhaar', 'Bank account', 'Farmer or trader registration details'],
    applicationMode: 'Online Portal', officialPortalUrl: 'https://enam.gov.in', tollFreeHelpline: '1800-270-0224'
  },
  {
    _id: 'krishi-bhagya', code: 'KRISHI-BHAGYA', name: 'Krishi Bhagya Scheme',
    kannadaName: 'ಕೃಷಿ ಭಾಗ್ಯ ಯೋಜನೆ', category: 'irrigation_infra',
    sponsoringBody: 'State Government', targetBeneficiaries: 'Rain-fed farmers in Karnataka',
    shortDescription: 'Karnataka support for farm ponds, micro-irrigation and rainwater harvesting.',
    detailedBenefits: ['Farm pond assistance', 'Polythene lining support', 'Micro-irrigation and pump sets'],
    eligibilityCriteria: ['Eligible Karnataka farmer with cultivable land'],
    requiredDocuments: ['Aadhaar', 'RTC/Pahani', 'Bank passbook'],
    applicationMode: 'Gram Panchayat / CSC', officialPortalUrl: 'https://raitamitra.karnataka.gov.in', tollFreeHelpline: '1800-425-3553'
  }
];

export const getSchemes = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category, search } = req.query;
    const query: any = { isActive: true };

    if (category && category !== 'all') {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { name: { $regex: String(search), $options: 'i' } },
        { code: { $regex: String(search), $options: 'i' } },
        { shortDescription: { $regex: String(search), $options: 'i' } }
      ];
    }

    let schemes = await Scheme.find(query).sort({ code: 1 });
    if (schemes.length === 0) {
      schemes = fallbackSchemes.filter((scheme: any) =>
        (category === 'all' || !category || scheme.category === category)
        && (!search || [scheme.name, scheme.code, scheme.shortDescription, ...scheme.eligibilityCriteria]
          .join(' ').toLowerCase().includes(String(search).toLowerCase()))
      ) as any;
    }
    res.status(200).json({ success: true, data: { schemes } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getSchemeById = async (req: Request, res: Response): Promise<void> => {
  try {
    const scheme = await Scheme.findById(req.params.id);
    if (!scheme) {
      res.status(404).json({ success: false, error: 'Scheme not found.', code: 'NOT_FOUND' });
      return;
    }
    res.status(200).json({ success: true, data: { scheme } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

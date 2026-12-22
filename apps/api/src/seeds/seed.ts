import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../config/db';
import { User } from '../models/User';
import { Product } from '../models/Product';
import { CropListing } from '../models/CropListing';
import { Offer } from '../models/Offer';
import { Equipment } from '../models/Equipment';
import { Booking } from '../models/Booking';
import { ExpertProfile } from '../models/ExpertProfile';
import { Appointment } from '../models/Appointment';
import { Diagnosis } from '../models/Diagnosis';
import { Scheme } from '../models/Scheme';
import { CropPlan } from '../models/CropPlan';
import { Notification } from '../models/Notification';

export const seedDatabase = async (): Promise<void> => {
  try {
    console.log('🌱 Starting KrushiSetu Realistic Development Data Seeder...');
    await connectDB();

    // Clear previous seed data
    console.log('🧹 Purging existing collections...');
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      CropListing.deleteMany({}),
      Offer.deleteMany({}),
      Equipment.deleteMany({}),
      Booking.deleteMany({}),
      ExpertProfile.deleteMany({}),
      Appointment.deleteMany({}),
      Diagnosis.deleteMany({}),
      Scheme.deleteMany({}),
      CropPlan.deleteMany({}),
      Notification.deleteMany({})
    ]);

    // 1. Seed Users for each role
    console.log('👤 Seeding accounts across all 5 roles...');
    const farmer = await User.create({
      name: 'Ramesh Patel',
      uniqueId: 'ramesh_patel',
      email: 'farmer@kisansetu.in',
      phone: '9876543210',
      password: 'Farmer@123',
      roles: ['farmer'],
      activeRole: 'farmer',
      language: 'en',
      address: {
        village: 'Alnavar',
        subDistrict: 'Dharwad Taluk',
        district: 'Dharwad',
        state: 'Karnataka',
        pincode: '581103'
      },
      farmDetails: {
        totalAcres: 6.5,
        primaryCrops: ['Tomato', 'Sona Masoori Paddy', 'Cotton'],
        soilType: 'Black Cotton Soil (Vertisol)',
        irrigationSource: 'borewell'
      },
      isVerified: true,
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80'
    });

    const buyer = await User.create({
      name: 'Vikram Agrawal',
      uniqueId: 'vikram_agrawal',
      email: 'buyer@kisansetu.in',
      phone: '9876543211',
      password: 'Buyer@123',
      roles: ['buyer'],
      activeRole: 'buyer',
      language: 'en',
      address: {
        village: 'APMC Yard',
        district: 'Hubli',
        state: 'Karnataka',
        pincode: '580025'
      },
      isVerified: true,
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80'
    });

    const seller = await User.create({
      name: 'Basavaraj Shivappa',
      uniqueId: 'basavaraj_s',
      email: 'seller@kisansetu.in',
      phone: '9876543212',
      password: 'Seller@123',
      roles: ['seller'],
      activeRole: 'seller',
      language: 'kn',
      address: {
        village: 'Navalgund',
        district: 'Dharwad',
        state: 'Karnataka',
        pincode: '582208'
      },
      isVerified: true,
      avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=256&q=80'
    });

    const expertUser = await User.create({
      name: 'Dr. R. K. Patil',
      uniqueId: 'dr_rkpatil',
      email: 'expert@kisansetu.in',
      phone: '9876543213',
      password: 'Expert@123',
      roles: ['expert'],
      activeRole: 'expert',
      language: 'en',
      address: {
        village: 'University Road',
        district: 'Dharwad',
        state: 'Karnataka',
        pincode: '580005'
      },
      isVerified: true,
      avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=256&q=80'
    });

    const admin = await User.create({
      name: 'KrushiSetu Admin Office',
      uniqueId: 'krushisetu_admin',
      email: 'admin@kisansetu.in',
      phone: '9876543214',
      password: 'Admin@123',
      roles: ['admin', 'farmer', 'seller'],
      activeRole: 'admin',
      language: 'en',
      address: {
        village: 'Krishi Bhavan',
        district: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560001'
      },
      isVerified: true,
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80'
    });

    // 2. Seed Expert Profiles
    console.log('🩺 Seeding verified agronomic and veterinary doctor profiles...');
    const patilProfile = await ExpertProfile.create({
      userId: expertUser._id,
      name: 'Dr. R. K. Patil',
      title: 'Senior Agronomist & Plant Pathology Specialist',
      specialization: 'plant_pathologist',
      qualification: 'Ph.D. Plant Pathology (UAS Dharwad), M.Sc. Agriculture',
      experienceYears: 18,
      languages: ['English', 'Kannada', 'Hindi'],
      consultationFee: 0, // Free government/NGO subsidized extension consultation
      rating: 4.95,
      reviewsCount: 142,
      availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      bio: 'Former UAS Dharwad Agricultural Extension Dean with over 18 years diagnosing fungal blights, viral leaf curl, and soil nematodes in paddy, chili, and tomato crops.',
      imageUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80',
      isVerified: true,
      hospitalOrClinicName: 'Dharwad Agronomic Research & Extension Clinic',
      location: {
        district: 'Dharwad',
        state: 'Karnataka',
        addressLine: 'Near UAS Campus, Dharwad',
        latitude: 15.4589,
        longitude: 75.0078
      }
    });

    const vetUser = await User.create({
      name: 'Dr. Sneha Hegde',
      uniqueId: 'dr_sneha_hegde',
      email: 'vet@kisansetu.in',
      phone: '9876543215',
      password: 'Vet@123',
      roles: ['expert'],
      activeRole: 'expert',
      language: 'kn',
      address: {
        district: 'Shivamogga',
        state: 'Karnataka',
        pincode: '577201'
      },
      isVerified: true
    });

    await ExpertProfile.create({
      userId: vetUser._id,
      name: 'Dr. Sneha Hegde',
      title: 'Chief Livestock & Dairy Veterinarian',
      specialization: 'veterinarian',
      qualification: 'B.V.Sc & A.H., M.V.Sc (Veterinary Medicine)',
      experienceYears: 11,
      languages: ['Kannada', 'English'],
      consultationFee: 150,
      rating: 4.88,
      reviewsCount: 89,
      availableDays: ['Mon', 'Wed', 'Fri', 'Sat'],
      bio: 'Specialist in dairy cow mastitis prevention, calf immunization schedules, ruminant nutrition, and buffalo reproductive healthcare.',
      imageUrl: 'https://images.unsplash.com/photo-1594824813515-568b6d8ef0b2?auto=format&fit=crop&w=400&q=80',
      isVerified: true,
      hospitalOrClinicName: 'Malnad District Veterinary Hospital',
      location: {
        district: 'Shivamogga',
        state: 'Karnataka',
        addressLine: 'Main Veterinary Clinic, Shivamogga',
        latitude: 13.9299,
        longitude: 75.5681
      }
    });

    // 3. Seed Agricultural Products
    console.log('📦 Seeding certified agricultural inputs & tools...');
    await Product.create([
      {
        sellerId: seller._id,
        sellerName: seller.name,
        title: 'Bikaneri Hybrid Tomato F1 High-Yield Seeds',
        description: 'Certified indeterminate hybrid tomato seeds resistant to bacterial wilt and tomato leaf curl virus (ToLCV). High firm fruit setting with 75-80 days harvest maturity.',
        category: 'seeds',
        brand: 'National Seeds Corp (NSC)',
        price: 480,
        discountPrice: 420,
        unit: 'packet (10g / ~3,000 seeds)',
        stockQuantity: 180,
        minOrderQuantity: 1,
        imageUrl: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80',
        specifications: { Germination: '92%', Purity: '99%', Season: 'Kharif / Rabi' },
        isOrganicCertified: false,
        rating: 4.9,
        numReviews: 34
      },
      {
        sellerId: seller._id,
        sellerName: seller.name,
        title: 'Trichoderma Viride 1.5% WP Bio-Fungicide',
        description: 'Antagonistic biological fungicide highly effective against seed rot, damping-off, collar rot, and soil-borne Phytophthora/Rhizoctonia fungal infections.',
        category: 'organic_inputs',
        brand: 'ICAR-NBAIR BioShield',
        price: 210,
        discountPrice: 185,
        unit: 'pack (1 kg)',
        stockQuantity: 250,
        minOrderQuantity: 2,
        imageUrl: 'https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?auto=format&fit=crop&w=600&q=80',
        specifications: { Formulation: 'Wettable Powder', CFU: '2 x 10^8 per gm', ShelfLife: '12 Months' },
        isOrganicCertified: true,
        rating: 4.85,
        numReviews: 51
      },
      {
        sellerId: seller._id,
        sellerName: seller.name,
        title: 'Cold-Pressed Pure Neem Oil (10,000 PPM Azadirachtin)',
        description: 'Natural broad-spectrum botanical pest deterrent. Emulsifiable concentrate effective against sucking pests, whiteflies, aphids, and leaf miners without harming pollinators.',
        category: 'organic_inputs',
        brand: 'Kisan Organics',
        price: 650,
        discountPrice: 580,
        unit: 'bottle (1 Litre)',
        stockQuantity: 95,
        minOrderQuantity: 1,
        imageUrl: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=600&q=80',
        specifications: { Purity: '100% Cold-Pressed', Azadirachtin: '10,000 ppm', Target: 'Sucking Pests' },
        isOrganicCertified: true,
        rating: 4.92,
        numReviews: 28
      },
      {
        sellerId: seller._id,
        sellerName: seller.name,
        title: '16-Litre 12V Dual-Motor Battery Knapsack Sprayer',
        description: 'Heavy-duty agricultural sprayer with continuous 6-hour battery autonomy, brass telescopic lance, 4 interchangeable nozzles, and pressure regulator valve.',
        category: 'tools',
        brand: 'Aspee AgriTech',
        price: 2950,
        discountPrice: 2650,
        unit: 'unit',
        stockQuantity: 40,
        minOrderQuantity: 1,
        imageUrl: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=600&q=80',
        specifications: { TankCapacity: '16 Litres', Battery: '12V 12Ah Lead-Acid', WorkingPressure: '0.2-0.45 Mpa' },
        isOrganicCertified: false,
        rating: 4.78,
        numReviews: 46
      },
      {
        sellerId: seller._id,
        sellerName: seller.name,
        title: 'Water Soluble NPK 19-19-19 Foliar Fertilizer',
        description: '100% water-soluble balanced crystalline fertilizer for fertigation and foliar spray. Promotes rapid vegetative growth, root branching, and fruit development.',
        category: 'fertilizers',
        brand: 'IFFCO Crystalline',
        price: 180,
        discountPrice: 165,
        unit: 'bag (1 kg)',
        stockQuantity: 400,
        minOrderQuantity: 5,
        imageUrl: 'https://images.unsplash.com/photo-1628352081506-83c43123ed6d?auto=format&fit=crop&w=600&q=80',
        specifications: { Nitrogen: '19%', Phosphorus: '19%', Potassium: '19%', Solubility: '100%' },
        isOrganicCertified: false,
        rating: 4.88,
        numReviews: 67
      }
    ]);

    // 4. Seed Crop Listings
    console.log('🌾 Seeding farmer harvest crop lots...');
    const crop1 = await CropListing.create({
      farmerId: farmer._id,
      farmerName: farmer.name,
      cropName: 'Sona Masoori Paddy',
      variety: 'BPT-5204 (Samba Mahsuri)',
      quantityQuintals: 120,
      availableQuantityQuintals: 120,
      expectedPricePerQuintal: 2850,
      qualityGrade: 'Grade A (Premium)',
      moisturePercentage: 11.5,
      harvestDate: '2026-09-28',
      location: {
        village: 'Alnavar',
        taluk: 'Dharwad',
        district: 'Dharwad',
        state: 'Karnataka'
      },
      images: [
        'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=800&q=80'
      ],
      description: 'Single-origin fine-grain Sona Masoori paddy sun-dried on clean tarpaulins. Low moisture, zero chalky grain, pest-free harvest ready for immediate APMC or miller pickup.',
      totalOffersCount: 2,
      highestOfferPerQuintal: 2780,
      status: 'active'
    });

    const crop2 = await CropListing.create({
      farmerId: farmer._id,
      farmerName: farmer.name,
      cropName: 'Fresh Hybrid Tomato',
      variety: 'Shivam Hybrid F1',
      quantityQuintals: 45,
      availableQuantityQuintals: 45,
      expectedPricePerQuintal: 1600,
      qualityGrade: 'Grade A (Premium)',
      moisturePercentage: 14.0,
      harvestDate: '2026-10-14',
      location: {
        village: 'Alnavar',
        taluk: 'Dharwad',
        district: 'Dharwad',
        state: 'Karnataka'
      },
      images: [
        'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80'
      ],
      description: 'Freshly harvested firm red tomatoes suitable for long-distance transport to Bangalore and Mumbai terminal markets. Packed in 25kg plastic crates.',
      totalOffersCount: 1,
      highestOfferPerQuintal: 1550,
      status: 'active'
    });

    // 5. Seed Buyer Offers
    console.log('🤝 Seeding buyer trade counter-offers...');
    await Offer.create([
      {
        listingId: crop1._id,
        cropName: crop1.cropName,
        buyerId: buyer._id,
        buyerName: buyer.name,
        buyerCompany: 'Shree Laxmi Modern Rice Mill, Hubli',
        offeredPricePerQuintal: 2780,
        quantityRequestedQuintals: 80,
        totalOfferAmount: 2780 * 80,
        proposedPickupDate: '2026-10-22',
        message: 'We will send our own 10-wheeler truck for farmgate weighment and cash settlement on pickup.',
        status: 'pending'
      },
      {
        listingId: crop1._id,
        cropName: crop1.cropName,
        buyerId: buyer._id,
        buyerName: 'Karnatak Agro Traders',
        buyerCompany: 'APMC Yard Trader Hubli',
        offeredPricePerQuintal: 2700,
        quantityRequestedQuintals: 120,
        totalOfferAmount: 2700 * 120,
        proposedPickupDate: '2026-10-25',
        message: 'Interested in full lot. Immediate spot payment through NEFT.',
        status: 'pending'
      },
      {
        listingId: crop2._id,
        cropName: crop2.cropName,
        buyerId: buyer._id,
        buyerName: buyer.name,
        buyerCompany: 'Hubli Fresh Mandi Wholesalers',
        offeredPricePerQuintal: 1550,
        quantityRequestedQuintals: 45,
        totalOfferAmount: 1550 * 45,
        proposedPickupDate: '2026-10-18',
        message: 'Ready to load entire harvest tomorrow morning at farm gate.',
        status: 'pending'
      }
    ]);

    // 6. Seed Equipment Rentals
    console.log('🚜 Seeding machinery rental listings...');
    const tractor = await Equipment.create({
      ownerId: seller._id,
      ownerName: seller.name,
      title: 'Mahindra 575 DI (45 HP) Tractor + 42-Blade Rotavator',
      type: 'tractor',
      machineModel: 'Mahindra 575 DI Sarpanch 2023',
      horsePower: 45,
      rate: 850,
      pricingType: 'hourly',
      includesOperator: true,
      fuelCostIncluded: true,
      location: {
        village: 'Navalgund',
        district: 'Dharwad',
        state: 'Karnataka',
        latitude: 15.5684,
        longitude: 75.3621
      },
      operationalRadiusKm: 30,
      imageUrl: 'https://images.unsplash.com/photo-1595246140625-573b715d11dc?auto=format&fit=crop&w=800&q=80',
      isAvailable: true,
      cancellationPolicy: 'Free cancellation up to 12 hours before scheduled field work.',
      rating: 4.95,
      totalBookings: 64
    });

    const drone = await Equipment.create({
      ownerId: seller._id,
      ownerName: seller.name,
      title: 'DGCA-Certified Agricultural Hexacopter Drone Sprayer (10L)',
      type: 'drone_sprayer',
      machineModel: 'AgriHawk Hexa-10L',
      horsePower: 0,
      rate: 450,
      pricingType: 'per_acre',
      includesOperator: true,
      fuelCostIncluded: true,
      location: {
        village: 'Dharwad Town',
        district: 'Dharwad',
        state: 'Karnataka',
        latitude: 15.4589,
        longitude: 75.0078
      },
      operationalRadiusKm: 50,
      imageUrl: 'https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=800&q=80',
      isAvailable: true,
      cancellationPolicy: 'Free rescheduling in case of high wind velocity (>15 km/h) or rain.',
      rating: 4.89,
      totalBookings: 38
    });

    // 7. Seed Equipment Booking
    console.log('📅 Seeding tractor rental booking...');
    await Booking.create({
      equipmentId: tractor._id,
      equipmentTitle: tractor.title,
      equipmentType: tractor.type,
      ownerId: seller._id,
      ownerName: seller.name,
      farmerId: farmer._id,
      farmerName: farmer.name,
      startDate: '2026-10-20',
      endDate: '2026-10-20',
      durationUnits: 4,
      totalAmount: 4 * 850,
      workLocation: farmer.address,
      cropType: 'Tomato field preparation',
      status: 'confirmed',
      notes: 'Deep plowing and rotavator mixing with farmyard manure for upcoming tomato plot.'
    });

    // 8. Seed Consultation Appointment
    console.log('📋 Seeding agronomic consultation request...');
    await Appointment.create({
      expertId: patilProfile._id,
      expertName: patilProfile.name,
      expertSpecialization: patilProfile.specialization,
      farmerId: farmer._id,
      farmerName: farmer.name,
      subject: 'Lower leaves showing yellow target spots in 2-acre tomato field',
      description: 'Noticed dark concentric rings on the lower third of tomato foliage following continuous night dew. Stems currently look intact.',
      cropOrAnimalDetails: {
        category: 'crop',
        name: 'Tomato (Shivam Hybrid)',
        ageOrStage: '45 Days (Flowering Stage)',
        symptomsDescription: 'Target concentric rings on oldest leaves with surrounding yellow halo.'
      },
      preferredDate: '2026-10-18',
      preferredTimeSlot: '11:00 AM - 12:00 PM',
      status: 'confirmed',
      prescriptionOrAdvice: 'Preliminary examination shows Early Blight (Alternaria solani). Apply organic Bordeaux mixture 1% immediately. Avoid overhead sprinkler irrigation.',
      doctorNotes: 'Monitor upper canopy; if infection spreads past 30%, consider targeted Mancozeb application.'
    });

    // 9. Seed Past AI Diagnoses
    console.log('🔬 Seeding past AI crop pathology screening records...');
    await Diagnosis.create({
      farmerId: farmer._id,
      cropName: 'Tomato',
      imageUrl: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80',
      predictedDisease: 'Tomato Early Blight',
      confidenceScore: 0.942,
      isDiseaseDetected: true,
      severity: 'moderate',
      details: {
        diseaseName: 'Tomato Early Blight',
        scientificName: 'Alternaria solani',
        crop: 'Tomato',
        confidence: 0.942,
        severity: 'moderate',
        symptoms: [
          'Concentric circular rings producing target-board lesions on older leaves',
          'Yellow chlorotic halo around leaf spots'
        ],
        organicRemedies: [
          'Spray Bordeaux mixture 1% or Trichoderma viride foliar spray @ 5g/L',
          'Mulch around plant base to prevent soil splash onto lower foliage'
        ],
        recommendedChemicalActions: [
          'Mancozeb 75% WP @ 2g/L (Consult local KVK for pre-harvest interval)'
        ],
        preventiveMeasures: [
          'Use certified pathogen-free seeds',
          'Maintain 60cm spacing between plants for airflow'
        ],
        warning_notice: 'Preliminary AI screening. Consult local KVK officer before high-volume spraying.'
      },
      consultationSuggested: false,
      notes: 'Initial test scan performed on plot B-2.'
    });

    // 10. Seed Government Schemes
    console.log('🏛️ Seeding verified Central & State Government agricultural welfare schemes...');
    await Scheme.create([
      {
        code: 'PM-KISAN',
        name: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
        kannadaName: 'ಪ್ರಧಾನ ಮಂತ್ರಿ ಕಿಸಾನ್ ಸಮ್ಮಾನ್ ನಿಧಿ',
        category: 'direct_benefit',
        sponsoringBody: 'Central Government',
        targetBeneficiaries: 'All landholding farmer families across India',
        shortDescription: 'Direct income support of ₹6,000 per year paid in three equal four-monthly installments directly into bank accounts via DBT.',
        detailedBenefits: [
          '₹2,000 credit every 4 months (April-July, August-November, December-March)',
          '100% direct bank transfer via Aadhaar-linked NPCI bridge',
          'Enables purchasing quality seeds, fertilizers, and field inputs without loan sharks'
        ],
        eligibilityCriteria: [
          'Farmer family owning cultivable land as per state revenue records',
          'Excluded: Institutional landholders, serving/retired government officers, income tax payees'
        ],
        requiredDocuments: [
          'Aadhaar Card linked with active mobile number',
          'Land ownership record (Pahani / RTC / 7/12 extract)',
          'Bank passbook copy with active DBT/NPCI seeding'
        ],
        applicationMode: 'Online Portal',
        officialPortalUrl: 'https://pmkisan.gov.in',
        tollFreeHelpline: '155261 / 011-24300606',
        isActive: true
      },
      {
        code: 'PMFBY',
        name: 'Pradhan Mantri Fasal Bima Yojana (Crop Insurance)',
        kannadaName: 'ಪ್ರಧಾನ ಮಂತ್ರಿ ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆ (ಬೆಳೆ ವಿಮೆ)',
        category: 'crop_insurance',
        sponsoringBody: 'Central Government',
        targetBeneficiaries: 'Farmers growing notified Kharif, Rabi and commercial horticultural crops',
        shortDescription: 'Comprehensive, low-premium insurance shielding farmers from unforeseen weather losses, pest attacks, localized hailstorms, and post-harvest drying rains.',
        detailedBenefits: [
          'Nominal premium: 2% for all Kharif food crops, 1.5% for Rabi crops, 5% for annual commercial/horticultural crops',
          'Full insured sum payable for post-harvest loss up to 14 days following unseasonal rain',
          'Immediate localized claim settlement via satellite and drone crop cutting yield data'
        ],
        eligibilityCriteria: [
          'All loanee and non-loanee farmers growing notified crops in notified insurance units',
          'Sharecroppers and tenant farmers with valid land tenancy agreement'
        ],
        requiredDocuments: [
          'Land possession certificate / Current season RTC/Pahani',
          'Crop Sowing Certificate issued by Village Agricultural Assistant or Gram Panchayat',
          'Aadhaar Card and Bank Account passbook'
        ],
        applicationMode: 'Online Portal',
        officialPortalUrl: 'https://pmfby.gov.in',
        tollFreeHelpline: '1800-180-1551',
        isActive: true
      },
      {
        code: 'KCC',
        name: 'Kisan Credit Card (KCC) Concessional Agricultural Credit',
        kannadaName: 'ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ ಯೋಜನೆ',
        category: 'credit_loan',
        sponsoringBody: 'Central Government',
        targetBeneficiaries: 'Small, marginal, and tenant farmers, dairy livestock owners, and fishermen',
        shortDescription: 'Flexible institutional credit up to ₹3,00,000 at a highly subsidized 4% effective interest rate (with timely repayment prompt subvention).',
        detailedBenefits: [
          'Short-term working capital for crop cultivation, fertilizer purchase, and animal fodder',
          'Effective interest rate of only 4% per annum upon prompt repayment',
          'No collateral security required for agricultural loans up to ₹1,60,000'
        ],
        eligibilityCriteria: [
          'Individual farmers / joint borrowers owner cultivators',
          'Tenant farmers, oral lessees, and sharecroppers',
          'SHGs or Joint Liability Groups (JLGs) of farmers'
        ],
        requiredDocuments: [
          'Filled KCC loan application form from any nationalized, rural, or cooperative bank',
          'Identity Proof (Aadhaar, Voter ID)',
          'Land records verified by revenue authority'
        ],
        applicationMode: 'Bank Branch',
        officialPortalUrl: 'https://myscheme.gov.in/schemes/kcc',
        tollFreeHelpline: '1800-115-526',
        isActive: true
      },
      {
        code: 'SHC',
        name: 'Soil Health Card Scheme (National Mission for Sustainable Agriculture)',
        kannadaName: 'ಮಣ್ಣು ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಯೋಜನೆ',
        category: 'soil_organic',
        sponsoringBody: 'Central Government',
        targetBeneficiaries: 'All farmers desiring to optimize chemical fertilizer costs',
        shortDescription: 'Free scientific laboratory testing of 12 soil parameters every 2 years, providing tailored fertilizer and bio-manure dosage recommendations.',
        detailedBenefits: [
          'Status of 12 vital soil chemical parameters: N, P, K, S, Zn, Fe, Cu, Mn, Bo, pH, EC, and Organic Carbon',
          'Prevents overspending on excessive urea and DAP by 25-35%',
          'Preserves long-term soil microbial vitality and moisture retention'
        ],
        eligibilityCriteria: [
          'All Indian farmers with farm land holdings across all states'
        ],
        requiredDocuments: [
          'Soil sample collected per GPS grid coordinates by village level worker',
          'Aadhaar number and land survey number'
        ],
        applicationMode: 'District Agricultural Office',
        officialPortalUrl: 'https://soilhealth.dac.gov.in',
        tollFreeHelpline: '011-23381012',
        isActive: true
      }
    ]);

    // 11. Seed In-App Notifications
    console.log('🔔 Seeding initial notifications for farmer...');
    await Notification.create([
      {
        userId: farmer._id,
        title: 'New Offer Received on Sona Masoori Paddy',
        message: 'Shree Laxmi Modern Rice Mill submitted an offer of ₹2,780/quintal for 80 quintals.',
        type: 'offer',
        isRead: false,
        link: `/crop-market/${crop1._id}`
      },
      {
        userId: farmer._id,
        title: 'Machindra Tractor Booking Confirmed',
        message: 'Basavaraj Shivappa has confirmed your tractor rental booking for Oct 20th.',
        type: 'booking',
        isRead: false,
        link: '/equipment/my-bookings'
      },
      {
        userId: farmer._id,
        title: 'Agro-Advisory Alert: Ideal Spray Window',
        message: 'Morning winds are mild (<10 km/h) with 0% rain forecast. Optimal conditions for foliar bio-fungicide application.',
        type: 'weather',
        isRead: true,
        link: '/weather-planning'
      }
    ]);

    console.log('✨ KrushiSetu database seed completed successfully!');
    console.log('\nDefault Test Accounts:');
    console.log('----------------------------------------------------');
    console.log('👨‍🌾 Farmer:     farmer@kisansetu.in  /  Farmer@123');
    console.log('🛒 Buyer:      buyer@kisansetu.in   /  Buyer@123');
    console.log('🏪 Seller:     seller@kisansetu.in  /  Seller@123');
    console.log('🩺 Expert:     expert@kisansetu.in  /  Expert@123');
    console.log('🛡️ Admin:      admin@kisansetu.in   /  Admin@123');
    console.log('----------------------------------------------------\n');
  } catch (error: any) {
    console.error('❌ Error during database seeding:', error);
    throw error;
  }
};

// If run directly via ts-node
if (require.main === module) {
  seedDatabase()
    .then(async () => {
      await disconnectDB();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error(err);
      await disconnectDB();
      process.exit(1);
    });
}

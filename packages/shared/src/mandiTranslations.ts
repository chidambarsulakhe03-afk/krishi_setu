import type { SupportedLanguage } from './translations';

const en = {
  liveNetwork: 'Live APMC Wholesale Mandi Network',
  title: 'Daily Wholesale Crop Prices & Market Trends',
  description: 'Official daily market arrivals and modal trade prices across Indian APMC mandis. Track price momentum, verify wholesale benchmarks, and decide the right time to sell your harvest.',
  refreshRates: 'Refresh Rates',
  buyCrops: 'Buy Crops from Farmers',
  browseHarvests: 'Browse Harvest Lots',
  sellAtRates: 'Sell at These Rates',
  popularCrops: 'Popular Crops Instant Check:',
  mandiRates: 'Mandi rates',
  commodityPlaceholder: 'e.g. Onion, Wheat, Tomato...',
  minLabel: 'Min',
  modalLabel: 'Modal',
  maxLabel: 'Max',
  filters: 'Target Market Filters',
  liveStream: 'Live APMC Stream',
  liveUnavailable: 'Live prices unavailable',
  lastUpdated: 'Last updated',
  state: 'Indian State',
  allStates: 'All Supported States',
  commodity: 'Commodity / Crop',
  mandi: 'APMC Wholesale Mandi',
  allMandis: 'All APMC Mandis in',
  searchResults: 'Search Results',
  searchPlaceholder: 'Search market, district, variety...',
  useLocation: 'Use my location',
  findingMarket: 'Finding your market...',
  locationPrivacy: 'Your browser will ask permission. Coordinates are sent to OpenStreetMap to identify your district and state, and are not saved.',
  modalBenchmark: 'Modal Benchmark',
  averageRate: 'Average modal rate per quintal',
  highestRate: 'Highest Market Rate',
  peakBid: 'Peak wholesale bid reported',
  minimumRate: 'Minimum Floor Rate',
  baseBid: 'Base quality entry bid',
  momentum: '14-Day Momentum',
  unavailable: 'Unavailable',
  upward: 'Upward market movement',
  correction: 'Slight market correction',
  noHistory: 'No verified price history available',
  trajectory: '14-Day Price Trajectory',
  trajectoryDescription: 'Modal price movement across daily market sessions (₹ / Quintal)',
  favorableWindow: 'Favorable selling window — Rates trending up',
  coolingTrend: 'Cooling trend — Check farmgate offers before selling',
  stablePricing: 'Stable pricing — Consistent wholesale demand',
  activeRecords: 'Active APMC Wholesale Mandi Records',
  priceUnit: 'Prices quoted in Indian Rupees per Quintal (100 kg)',
  officialRates: 'Official APMC Daily Wholesale Market Rates',
  loadingPrices: 'Fetching daily wholesale mandi price feed...',
  noMatchingRecords: 'No mandi records match your current filters',
  liveRecordsUnavailable: 'Live mandi prices are unavailable',
  broadenSearch: 'Try clearing the APMC Mandi filter or choosing a broader crop name.',
  providerUnavailable: 'The live market provider did not return current records. Please try again later.',
  resetFilters: 'Reset Filters',
  grade: 'FAQ Grade',
  variety: 'Variety',
  standardLocal: 'Standard Local',
  modalPrice: 'Modal Price',
  perQuintal: '/ Quintal',
  district: 'District',
  arrivalDate: 'Arrival Date',
  providerRecord: 'Market provider record',
  browseCropLots: 'Browse Crop Lots',
  listHarvest: 'List Harvest',
  zeroCommission: 'Zero Middleman Commission',
  buyerCtaTitle: 'Looking to procure crops directly from farmers?',
  sellerCtaTitle: 'Want better rates than your local APMC yard?',
  buyerCtaDescription: 'Browse active farmgate harvest lots, compare quality and quantity, then send a purchase offer directly to the farmer.',
  sellerCtaDescription: 'Skip transport queues and mandi agent cuts. List your harvest on KrushiSetu to receive competitive bids from processors, mills, and bulk buyers.',
  browseCropsToBuy: 'Browse Crops to Buy',
  listHarvestFree: 'List Your Harvest for Free'
};

type MandiStrings = { [K in keyof typeof en]: string };

export const mandiTranslations: Record<SupportedLanguage, MandiStrings> = {
  en,
  kn: {
    liveNetwork: 'ನೇರ ಎಪಿಎಂಸಿ ಸಗಟು ಮಾರುಕಟ್ಟೆ ಜಾಲ',
    title: 'ದೈನಂದಿನ ಸಗಟು ಬೆಳೆ ಬೆಲೆಗಳು ಮತ್ತು ಮಾರುಕಟ್ಟೆ ಪ್ರವೃತ್ತಿಗಳು',
    description: 'ಭಾರತದ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆಗಳ ಅಧಿಕೃತ ದೈನಂದಿನ ಆಗಮನ ಮತ್ತು ಸರಾಸರಿ ವ್ಯಾಪಾರ ಬೆಲೆಗಳು. ಬೆಲೆ ಪ್ರವೃತ್ತಿ ಪರಿಶೀಲಿಸಿ, ಸಗಟು ಮಾನದಂಡಗಳನ್ನು ಹೋಲಿಸಿ, ಬೆಳೆ ಮಾರಾಟದ ಸರಿಯಾದ ಸಮಯ ನಿರ್ಧರಿಸಿ.',
    refreshRates: 'ದರಗಳನ್ನು ನವೀಕರಿಸಿ', buyCrops: 'ರೈತರಿಂದ ಬೆಳೆ ಖರೀದಿಸಿ', browseHarvests: 'ಬೆಳೆ ಪಟ್ಟಿಗಳನ್ನು ನೋಡಿ', sellAtRates: 'ಈ ದರದಲ್ಲಿ ಮಾರಾಟ ಮಾಡಿ', popularCrops: 'ಜನಪ್ರಿಯ ಬೆಳೆಗಳ ತ್ವರಿತ ಪರಿಶೀಲನೆ:', mandiRates: 'ಮಂಡಿ ದರಗಳು', commodityPlaceholder: 'ಉದಾ. ಈರುಳ್ಳಿ, ಗೋಧಿ, ಟೊಮೇಟೊ...', minLabel: 'ಕನಿಷ್ಠ', modalLabel: 'ಸರಾಸರಿ', maxLabel: 'ಗರಿಷ್ಠ',
    filters: 'ಮಾರುಕಟ್ಟೆ ಆಯ್ಕೆಗಳು', liveStream: 'ನೇರ ಎಪಿಎಂಸಿ ಮಾಹಿತಿ', liveUnavailable: 'ನೇರ ಬೆಲೆಗಳು ಲಭ್ಯವಿಲ್ಲ', lastUpdated: 'ಕೊನೆಯ ನವೀಕರಣ', state: 'ಭಾರತೀಯ ರಾಜ್ಯ', allStates: 'ಬೆಂಬಲಿತ ಎಲ್ಲಾ ರಾಜ್ಯಗಳು', commodity: 'ವಸ್ತು / ಬೆಳೆ', mandi: 'ಎಪಿಎಂಸಿ ಸಗಟು ಮಾರುಕಟ್ಟೆ', allMandis: 'ಇಲ್ಲಿನ ಎಲ್ಲಾ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆಗಳು', searchResults: 'ಫಲಿತಾಂಶಗಳನ್ನು ಹುಡುಕಿ', searchPlaceholder: 'ಮಾರುಕಟ್ಟೆ, ಜಿಲ್ಲೆ, ತಳಿಯನ್ನು ಹುಡುಕಿ...', useLocation: 'ನನ್ನ ಸ್ಥಳ ಬಳಸಿ', findingMarket: 'ನಿಮ್ಮ ಮಾರುಕಟ್ಟೆ ಹುಡುಕಲಾಗುತ್ತಿದೆ...', locationPrivacy: 'ನಿಮ್ಮ ಬ್ರೌಸರ್ ಅನುಮತಿ ಕೇಳುತ್ತದೆ. ಜಿಲ್ಲೆ ಮತ್ತು ರಾಜ್ಯ ಗುರುತಿಸಲು ಸ್ಥಳಾಂಶಗಳನ್ನು OpenStreetMap ಗೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ; ಅವುಗಳನ್ನು ಉಳಿಸಲಾಗುವುದಿಲ್ಲ.',
    modalBenchmark: 'ಸರಾಸರಿ ಮಾನದಂಡ ದರ', averageRate: 'ಪ್ರತಿ ಕ್ವಿಂಟಲ್‌ನ ಸರಾಸರಿ ದರ', highestRate: 'ಅತ್ಯಧಿಕ ಮಾರುಕಟ್ಟೆ ದರ', peakBid: 'ವರದಿಯಾದ ಗರಿಷ್ಠ ಸಗಟು ಬಿಡ್', minimumRate: 'ಕನಿಷ್ಠ ದರ', baseBid: 'ಮೂಲ ಗುಣಮಟ್ಟದ ಆರಂಭಿಕ ಬಿಡ್', momentum: '14 ದಿನಗಳ ಬೆಲೆ ಚಲನೆ', unavailable: 'ಲಭ್ಯವಿಲ್ಲ', upward: 'ಮಾರುಕಟ್ಟೆ ದರ ಏರಿಕೆ', correction: 'ದರದಲ್ಲಿ ಸ್ವಲ್ಪ ಇಳಿಕೆ', noHistory: 'ಪರಿಶೀಲಿತ ಬೆಲೆ ಇತಿಹಾಸ ಲಭ್ಯವಿಲ್ಲ', trajectory: '14 ದಿನಗಳ ಬೆಲೆ ಪ್ರವೃತ್ತಿ', trajectoryDescription: 'ದೈನಂದಿನ ಮಾರುಕಟ್ಟೆ ಅವಧಿಗಳ ಸರಾಸರಿ ಬೆಲೆ ಚಲನೆ (₹ / ಕ್ವಿಂಟಲ್)', favorableWindow: 'ಮಾರಾಟಕ್ಕೆ ಸೂಕ್ತ ಸಮಯ — ದರಗಳು ಏರುತ್ತಿವೆ', coolingTrend: 'ದರ ಇಳಿಯುತ್ತಿದೆ — ಮಾರಾಟಕ್ಕೂ ಮೊದಲು ರೈತರಿಂದ ನೇರ ಕೊಡುಗೆ ಪರಿಶೀಲಿಸಿ', stablePricing: 'ಸ್ಥಿರ ಬೆಲೆ — ಸಗಟು ಬೇಡಿಕೆ ಸ್ಥಿರವಾಗಿದೆ',
    activeRecords: 'ಪ್ರಸ್ತುತ ಎಪಿಎಂಸಿ ಸಗಟು ಮಾರುಕಟ್ಟೆ ದಾಖಲೆಗಳು', priceUnit: 'ಬೆಲೆಗಳು ಪ್ರತಿ ಕ್ವಿಂಟಲ್‌ಗೆ (100 ಕೆಜಿ) ಭಾರತೀಯ ರೂಪಾಯಿಗಳಲ್ಲಿ', officialRates: 'ಅಧಿಕೃತ ಎಪಿಎಂಸಿ ದೈನಂದಿನ ಸಗಟು ಮಾರುಕಟ್ಟೆ ದರಗಳು', loadingPrices: 'ದೈನಂದಿನ ಸಗಟು ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ಪಡೆಯಲಾಗುತ್ತಿದೆ...', noMatchingRecords: 'ನಿಮ್ಮ ಆಯ್ಕೆಗಳಿಗೆ ಹೊಂದುವ ಮಾರುಕಟ್ಟೆ ದಾಖಲೆಗಳಿಲ್ಲ', liveRecordsUnavailable: 'ನೇರ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು ಲಭ್ಯವಿಲ್ಲ', broadenSearch: 'ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ ಅಥವಾ ಬೆಳೆ ಹೆಸರನ್ನು ಸಾಮಾನ್ಯವಾಗಿ ಹುಡುಕಿ.', providerUnavailable: 'ನೇರ ಮಾರುಕಟ್ಟೆ ಸೇವೆಯಿಂದ ಪ್ರಸ್ತುತ ದಾಖಲೆಗಳು ಬಂದಿಲ್ಲ. ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', resetFilters: 'ಫಿಲ್ಟರ್‌ಗಳನ್ನು ಮರುಹೊಂದಿಸಿ', grade: 'ಎಫ್‌ಎಕ್ಯೂ ದರ್ಜೆ', variety: 'ತಳಿ', standardLocal: 'ಸ್ಥಳೀಯ ಸಾಮಾನ್ಯ ತಳಿ', modalPrice: 'ಸರಾಸರಿ ಬೆಲೆ', perQuintal: '/ ಕ್ವಿಂಟಲ್', district: 'ಜಿಲ್ಲೆ', arrivalDate: 'ಆಗಮನ ದಿನಾಂಕ', providerRecord: 'ಮಾರುಕಟ್ಟೆ ಸೇವೆಯ ದಾಖಲೆ', browseCropLots: 'ಬೆಳೆ ಪಟ್ಟಿಗಳನ್ನು ನೋಡಿ', listHarvest: 'ಬೆಳೆ ಪಟ್ಟಿ ಮಾಡಿ', zeroCommission: 'ಮಧ್ಯವರ್ತಿ ಕಮಿಷನ್ ಇಲ್ಲ', buyerCtaTitle: 'ರೈತರಿಂದ ನೇರವಾಗಿ ಬೆಳೆ ಖರೀದಿಸಲು ಬಯಸುವಿರಾ?', sellerCtaTitle: 'ಸ್ಥಳೀಯ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆಗಿಂತ ಉತ್ತಮ ದರ ಬೇಕೇ?', buyerCtaDescription: 'ರೈತರ ಬೆಳೆ ಪಟ್ಟಿಗಳನ್ನು ನೋಡಿ, ಗುಣಮಟ್ಟ ಮತ್ತು ಪ್ರಮಾಣ ಹೋಲಿಸಿ, ರೈತರಿಗೆ ನೇರ ಖರೀದಿ ಕೊಡುಗೆ ಕಳುಹಿಸಿ.', sellerCtaDescription: 'ಸಾರಿಗೆ ಸಾಲು ಮತ್ತು ಮಾರುಕಟ್ಟೆ ಕಮಿಷನ್ ತಪ್ಪಿಸಿ. ಸಂಸ್ಕರಣಾ ಘಟಕಗಳು, ಮಿಲ್‌ಗಳು ಮತ್ತು ಸಗಟು ಖರೀದಿದಾರರಿಂದ ಸ್ಪರ್ಧಾತ್ಮಕ ಬಿಡ್ ಪಡೆಯಲು ಕೃಷಿಸೇತುವಿನಲ್ಲಿ ಬೆಳೆ ಪಟ್ಟಿ ಮಾಡಿ.', browseCropsToBuy: 'ಖರೀದಿಸಲು ಬೆಳೆ ನೋಡಿ', listHarvestFree: 'ನಿಮ್ಮ ಬೆಳೆ ಉಚಿತವಾಗಿ ಪಟ್ಟಿ ಮಾಡಿ'
  },
  hi: {
    liveNetwork: 'लाइव एपीएमसी थोक मंडी नेटवर्क',
    title: 'दैनिक थोक फ़सल भाव और बाज़ार रुझान',
    description: 'भारत की एपीएमसी मंडियों के आधिकारिक दैनिक आवक और औसत व्यापार भाव। भाव का रुझान देखें, थोक मानकों की जाँच करें और फ़सल बेचने का सही समय चुनें।',
    refreshRates: 'भाव रीफ़्रेश करें', buyCrops: 'किसानों से फ़सल खरीदें', browseHarvests: 'फ़सल लॉट देखें', sellAtRates: 'इन भावों पर बेचें', popularCrops: 'लोकप्रिय फ़सलों की त्वरित जाँच:', mandiRates: 'मंडी भाव', commodityPlaceholder: 'जैसे प्याज़, गेहूँ, टमाटर...', minLabel: 'न्यूनतम', modalLabel: 'औसत', maxLabel: 'अधिकतम',
    filters: 'लक्षित बाज़ार फ़िल्टर', liveStream: 'लाइव एपीएमसी फ़ीड', liveUnavailable: 'लाइव भाव उपलब्ध नहीं', lastUpdated: 'अंतिम अपडेट', state: 'भारतीय राज्य', allStates: 'सभी समर्थित राज्य', commodity: 'जिंस / फ़सल', mandi: 'एपीएमसी थोक मंडी', allMandis: 'सभी एपीएमसी मंडियाँ —', searchResults: 'नतीजे खोजें', searchPlaceholder: 'मंडी, ज़िला या किस्म खोजें...', useLocation: 'मेरी लोकेशन इस्तेमाल करें', findingMarket: 'आपकी मंडी खोजी जा रही है...', locationPrivacy: 'आपका ब्राउज़र अनुमति माँगेगा। ज़िला और राज्य पहचानने के लिए लोकेशन OpenStreetMap को भेजी जाती है और सहेजी नहीं जाती।',
    modalBenchmark: 'औसत बाज़ार भाव', averageRate: 'प्रति क्विंटल औसत भाव', highestRate: 'सबसे ऊँचा बाज़ार भाव', peakBid: 'रिपोर्ट की गई ऊँची थोक बोली', minimumRate: 'न्यूनतम आधार भाव', baseBid: 'आधार गुणवत्ता की शुरुआती बोली', momentum: '14-दिन का रुझान', unavailable: 'उपलब्ध नहीं', upward: 'बाज़ार भाव बढ़ रहे हैं', correction: 'भाव में हल्की गिरावट', noHistory: 'सत्यापित भाव इतिहास उपलब्ध नहीं', trajectory: '14-दिन का भाव रुझान', trajectoryDescription: 'दैनिक बाज़ार सत्रों में औसत भाव (₹ / क्विंटल)', favorableWindow: 'बेचने का अच्छा समय — भाव बढ़ रहे हैं', coolingTrend: 'भाव धीमे हैं — बेचने से पहले खेत से मिले प्रस्ताव देखें', stablePricing: 'भाव स्थिर — थोक माँग बनी हुई है',
    activeRecords: 'सक्रिय एपीएमसी थोक मंडी रिकॉर्ड', priceUnit: 'भाव भारतीय रुपये प्रति क्विंटल (100 किग्रा) में', officialRates: 'आधिकारिक एपीएमसी दैनिक थोक मंडी भाव', loadingPrices: 'दैनिक थोक मंडी भाव लोड हो रहे हैं...', noMatchingRecords: 'आपके फ़िल्टर से मेल खाते मंडी रिकॉर्ड नहीं मिले', liveRecordsUnavailable: 'लाइव मंडी भाव उपलब्ध नहीं हैं', broadenSearch: 'एपीएमसी मंडी फ़िल्टर हटाएँ या फ़सल का सामान्य नाम चुनें।', providerUnavailable: 'लाइव बाज़ार सेवा से अभी रिकॉर्ड नहीं मिले। कृपया बाद में फिर कोशिश करें।', resetFilters: 'फ़िल्टर रीसेट करें', grade: 'एफ़एक्यू ग्रेड', variety: 'किस्म', standardLocal: 'स्थानीय सामान्य किस्म', modalPrice: 'औसत भाव', perQuintal: '/ क्विंटल', district: 'ज़िला', arrivalDate: 'आवक की तारीख', providerRecord: 'बाज़ार सेवा रिकॉर्ड', browseCropLots: 'फ़सल लॉट देखें', listHarvest: 'फ़सल सूचीबद्ध करें', zeroCommission: 'बिचौलिया कमीशन शून्य', buyerCtaTitle: 'क्या आप किसानों से सीधे फ़सल खरीदना चाहते हैं?', sellerCtaTitle: 'स्थानीय एपीएमसी से बेहतर भाव चाहिए?', buyerCtaDescription: 'खेत से उपलब्ध फ़सल लॉट देखें, गुणवत्ता और मात्रा की तुलना करें और किसान को सीधे खरीद प्रस्ताव भेजें।', sellerCtaDescription: 'ढुलाई की कतार और मंडी कमीशन से बचें। प्रसंस्करण इकाइयों, मिलों और थोक खरीदारों से बेहतर बोलियाँ पाने के लिए कृषिसेतु पर फ़सल सूचीबद्ध करें।', browseCropsToBuy: 'खरीदने के लिए फ़सल देखें', listHarvestFree: 'अपनी फ़सल मुफ़्त सूचीबद्ध करें'
  },
  mr: {
    liveNetwork: 'थेट एपीएमसी घाऊक मंडी नेटवर्क',
    title: 'दैनिक घाऊक पीक दर आणि बाजारातील कल',
    description: 'भारतातील एपीएमसी मंड्यांमधील अधिकृत दैनिक आवक आणि सरासरी व्यापार दर. दरांचा कल पाहा, घाऊक मानक तपासा आणि पीक विक्रीची योग्य वेळ ठरवा.',
    refreshRates: 'दर रिफ्रेश करा', buyCrops: 'शेतकऱ्यांकडून पीक खरेदी करा', browseHarvests: 'पीक लॉट पाहा', sellAtRates: 'या दराने विक्री करा', popularCrops: 'लोकप्रिय पिकांची झटपट तपासणी:', mandiRates: 'मंडीचे दर', commodityPlaceholder: 'उदा. कांदा, गहू, टोमॅटो...', minLabel: 'किमान', modalLabel: 'सरासरी', maxLabel: 'कमाल',
    filters: 'लक्ष्य बाजार फिल्टर', liveStream: 'थेट एपीएमसी माहिती', liveUnavailable: 'थेट दर उपलब्ध नाहीत', lastUpdated: 'शेवटचे अपडेट', state: 'भारतीय राज्य', allStates: 'सर्व समर्थित राज्ये', commodity: 'शेतमाल / पीक', mandi: 'एपीएमसी घाऊक मंडी', allMandis: 'सर्व एपीएमसी मंड्या —', searchResults: 'निकाल शोधा', searchPlaceholder: 'बाजार, जिल्हा किंवा जात शोधा...', useLocation: 'माझे स्थान वापरा', findingMarket: 'तुमची मंडी शोधत आहे...', locationPrivacy: 'तुमचा ब्राउझर परवानगी मागेल. जिल्हा आणि राज्य ओळखण्यासाठी स्थान OpenStreetMap कडे पाठवले जाते; ते जतन केले जात नाही.',
    modalBenchmark: 'सरासरी बाजार दर', averageRate: 'प्रति क्विंटल सरासरी दर', highestRate: 'सर्वाधिक बाजार दर', peakBid: 'नोंदवलेली सर्वोच्च घाऊक बोली', minimumRate: 'किमान आधार दर', baseBid: 'मूळ गुणवत्तेची सुरुवातीची बोली', momentum: '14 दिवसांचा कल', unavailable: 'उपलब्ध नाही', upward: 'बाजार दर वाढत आहेत', correction: 'दरात थोडी घट', noHistory: 'पडताळलेला दर इतिहास उपलब्ध नाही', trajectory: '14 दिवसांचा दर कल', trajectoryDescription: 'दैनिक बाजार सत्रांमधील सरासरी दर (₹ / क्विंटल)', favorableWindow: 'विक्रीसाठी योग्य वेळ — दर वाढत आहेत', coolingTrend: 'दर मंदावले — विक्रीपूर्वी थेट शेतमाल प्रस्ताव तपासा', stablePricing: 'दर स्थिर — घाऊक मागणी कायम',
    activeRecords: 'सक्रिय एपीएमसी घाऊक मंडी नोंदी', priceUnit: 'दर भारतीय रुपये प्रति क्विंटल (100 किलो) मध्ये', officialRates: 'अधिकृत एपीएमसी दैनिक घाऊक मंडी दर', loadingPrices: 'दैनिक घाऊक मंडी दर मिळवत आहे...', noMatchingRecords: 'तुमच्या फिल्टरशी जुळणाऱ्या मंडी नोंदी नाहीत', liveRecordsUnavailable: 'थेट मंडी दर उपलब्ध नाहीत', broadenSearch: 'एपीएमसी मंडी फिल्टर काढा किंवा पिकाचे सर्वसाधारण नाव निवडा.', providerUnavailable: 'थेट बाजार सेवेकडून सध्याच्या नोंदी मिळाल्या नाहीत. नंतर पुन्हा प्रयत्न करा.', resetFilters: 'फिल्टर रीसेट करा', grade: 'एफएक्यू दर्जा', variety: 'जात', standardLocal: 'स्थानिक सर्वसाधारण जात', modalPrice: 'सरासरी दर', perQuintal: '/ क्विंटल', district: 'जिल्हा', arrivalDate: 'आवक दिनांक', providerRecord: 'बाजार सेवा नोंद', browseCropLots: 'पीक लॉट पाहा', listHarvest: 'पीक नोंदवा', zeroCommission: 'मध्यस्थ कमिशन शून्य', buyerCtaTitle: 'शेतकऱ्यांकडून थेट पीक खरेदी करायचे आहे?', sellerCtaTitle: 'स्थानिक एपीएमसीपेक्षा चांगला दर हवा आहे?', buyerCtaDescription: 'शेतावरील पीक लॉट पाहा, गुणवत्ता आणि प्रमाणाची तुलना करा आणि शेतकऱ्याला थेट खरेदी प्रस्ताव पाठवा.', sellerCtaDescription: 'वाहतुकीच्या रांगा आणि मंडी कमिशन टाळा. प्रक्रिया केंद्रे, गिरण्या आणि घाऊक खरेदीदारांकडून स्पर्धात्मक बोली मिळवण्यासाठी कृषिसेतूवर पीक नोंदवा.', browseCropsToBuy: 'खरेदीसाठी पीक पाहा', listHarvestFree: 'तुमचे पीक विनामूल्य नोंदवा'
  }
};

export const mandiLocationTranslations: Record<SupportedLanguage, {
  secure: string; unavailable: string; statesUnavailable: string; lookupFailed: string;
  unsupportedState: string; unknownState: string; denied: string; timeout: string;
  settings: string; marketsUnavailable: string; foundMarket: string; foundState: string;
  marketSelected: string; noLocalMarket: string;
}> = {
  en: {
    secure: 'Location access requires HTTPS or localhost.', unavailable: 'Location is not available in this browser.', statesUnavailable: 'Supported market states could not be loaded. Please try again.', lookupFailed: 'Could not look up your location. Please try again.', unsupportedState: 'Mandi prices are not available for {state}. Choose a supported state manually.', unknownState: 'Could not identify a supported state from your location. Choose a state manually.', denied: 'Location permission was denied. Allow location access in your browser and try again.', timeout: 'Location lookup timed out. Please try again.', settings: 'Could not determine your location. Check your browser location settings and try again.', marketsUnavailable: 'Your location was found, but markets for this state could not be loaded.', foundMarket: 'Location found: {district}, {state}. Selecting a matching market if available...', foundState: 'Location found in {state}.', marketSelected: 'Selected the {district} market.', noLocalMarket: 'No listed market for {district}; showing all markets in {state}.'
  },
  kn: {
    secure: 'ಸ್ಥಳ ಪ್ರವೇಶಕ್ಕೆ HTTPS ಅಥವಾ localhost ಅಗತ್ಯವಿದೆ.', unavailable: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಸ್ಥಳ ಸೇವೆ ಲಭ್ಯವಿಲ್ಲ.', statesUnavailable: 'ಬೆಂಬಲಿತ ಮಾರುಕಟ್ಟೆ ರಾಜ್ಯಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', lookupFailed: 'ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಹುಡುಕಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', unsupportedState: '{state}ಗೆ ಮಂಡಿ ದರಗಳು ಲಭ್ಯವಿಲ್ಲ. ಬೆಂಬಲಿತ ರಾಜ್ಯವನ್ನು ಕೈಯಾರೆ ಆಯ್ಕೆಮಾಡಿ.', unknownState: 'ನಿಮ್ಮ ಸ್ಥಳದಿಂದ ಬೆಂಬಲಿತ ರಾಜ್ಯವನ್ನು ಗುರುತಿಸಲಾಗಲಿಲ್ಲ. ರಾಜ್ಯವನ್ನು ಕೈಯಾರೆ ಆಯ್ಕೆಮಾಡಿ.', denied: 'ಸ್ಥಳ ಅನುಮತಿಯನ್ನು ನಿರಾಕರಿಸಲಾಗಿದೆ. ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಅನುಮತಿ ನೀಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', timeout: 'ಸ್ಥಳ ಹುಡುಕಲು ಹೆಚ್ಚು ಸಮಯವಾಗಿದೆ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.', settings: 'ಸ್ಥಳ ನಿರ್ಧರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಬ್ರೌಸರ್ ಸ್ಥಳ ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.', marketsUnavailable: 'ನಿಮ್ಮ ಸ್ಥಳ ಕಂಡುಬಂದಿದೆ, ಆದರೆ ಈ ರಾಜ್ಯದ ಮಾರುಕಟ್ಟೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.', foundMarket: 'ಸ್ಥಳ ಕಂಡುಬಂದಿದೆ: {district}, {state}. ಹೊಂದುವ ಮಾರುಕಟ್ಟೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಲಾಗುತ್ತಿದೆ...', foundState: '{state}ನಲ್ಲಿ ಸ್ಥಳ ಕಂಡುಬಂದಿದೆ.', marketSelected: '{district} ಮಾರುಕಟ್ಟೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಲಾಗಿದೆ.', noLocalMarket: '{district}ನಲ್ಲಿ ಮಾರುಕಟ್ಟೆ ಇಲ್ಲ; {state}ನ ಎಲ್ಲಾ ಮಾರುಕಟ್ಟೆಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ.'
  },
  hi: {
    secure: 'लोकेशन के लिए HTTPS या localhost आवश्यक है।', unavailable: 'इस ब्राउज़र में लोकेशन उपलब्ध नहीं है।', statesUnavailable: 'समर्थित मंडी राज्यों की सूची लोड नहीं हुई। फिर कोशिश करें।', lookupFailed: 'आपकी लोकेशन नहीं मिल सकी। फिर कोशिश करें।', unsupportedState: '{state} के लिए मंडी भाव उपलब्ध नहीं हैं। समर्थित राज्य चुनें।', unknownState: 'आपकी लोकेशन से समर्थित राज्य नहीं मिला। राज्य चुनें।', denied: 'लोकेशन अनुमति नहीं मिली। ब्राउज़र में अनुमति देकर फिर कोशिश करें।', timeout: 'लोकेशन खोजने में समय लगा। फिर कोशिश करें।', settings: 'लोकेशन नहीं मिली। ब्राउज़र की लोकेशन सेटिंग जाँचें।', marketsUnavailable: 'लोकेशन मिल गई, लेकिन इस राज्य की मंडियाँ लोड नहीं हुईं।', foundMarket: 'लोकेशन मिली: {district}, {state}। उपलब्ध मंडी चुनी जा रही है...', foundState: '{state} में लोकेशन मिली।', marketSelected: '{district} मंडी चुनी गई।', noLocalMarket: '{district} में मंडी नहीं मिली; {state} की सभी मंडियाँ दिखाई जा रही हैं।'
  },
  mr: {
    secure: 'स्थान वापरण्यासाठी HTTPS किंवा localhost आवश्यक आहे.', unavailable: 'या ब्राउझरमध्ये स्थान सेवा उपलब्ध नाही.', statesUnavailable: 'समर्थित बाजार राज्ये लोड करता आली नाहीत. पुन्हा प्रयत्न करा.', lookupFailed: 'तुमचे स्थान शोधता आले नाही. पुन्हा प्रयत्न करा.', unsupportedState: '{state}साठी मंडी दर उपलब्ध नाहीत. समर्थित राज्य निवडा.', unknownState: 'तुमच्या स्थानावरून समर्थित राज्य ओळखता आले नाही. राज्य निवडा.', denied: 'स्थान परवानगी नाकारली. ब्राउझरमध्ये परवानगी देऊन पुन्हा प्रयत्न करा.', timeout: 'स्थान शोधण्यास वेळ लागला. पुन्हा प्रयत्न करा.', settings: 'स्थान समजू शकले नाही. ब्राउझरची स्थान सेटिंग तपासा.', marketsUnavailable: 'तुमचे स्थान सापडले, पण या राज्यातील बाजार लोड करता आले नाहीत.', foundMarket: 'स्थान सापडले: {district}, {state}. उपलब्ध मंडी निवडत आहे...', foundState: '{state}मध्ये स्थान सापडले.', marketSelected: '{district} मंडी निवडली.', noLocalMarket: '{district}मध्ये मंडी नाही; {state}मधील सर्व मंड्या दाखवत आहे.'
  }
};

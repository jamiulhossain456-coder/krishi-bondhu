import type { AreaUnit, CropType, PesticideAmountUnit } from '../lib/cropDisease';
import type { DiagnosisKey, Language } from '../types';

export type MarketplaceCategoryId =
  | 'fertilizers'
  | 'seeds'
  | 'pesticides'
  | 'tools'
  | 'irrigation'
  | 'machinery'
  | 'plant-care';

export type LocalizedText = { en: string; bn: string };
export type ProductAvailability = 'available' | 'limited' | 'unavailable';

export interface MarketplaceCategory {
  id: MarketplaceCategoryId;
  name: LocalizedText;
  description: LocalizedText;
  subcategories: LocalizedText[];
}

export interface ProductVariant {
  id: string;
  size: LocalizedText;
  price: number;
  compareAtPrice?: number;
}

export interface MarketplaceProduct {
  id: string;
  name: LocalizedText;
  brand: string;
  category: MarketplaceCategoryId;
  productType: LocalizedText;
  description: LocalizedText;
  variants: ProductVariant[];
  availability: ProductAvailability;
  cropIds: CropType[];
  targetDiseaseIds?: DiagnosisKey[];
  treatmentIds?: string[];
  activeIngredients?: string[];
  keywords: string[];
  safetyNotice?: LocalizedText;
  specifications?: LocalizedText[];
  merchant: string;
  demoRating?: { score: number; reviewCount: number };
  featured?: boolean;
  bestSeller?: boolean;
  newArrival?: boolean;
  popularity: number;
  addedAt: string;
}

export interface ProductRecommendationContext {
  diseaseId: DiagnosisKey;
  diseaseName: string;
  cropName: string;
  treatmentId: string;
  treatmentName: string;
  activeIngredient: string;
  productId?: string;
  applicationAmount?: { value: number; unit: PesticideAmountUnit };
  landArea?: number;
  landUnit?: AreaUnit;
  dosageUsed?: { value: number; unit: PesticideAmountUnit; basis: AreaUnit };
  dosageSource?: 'verified-label' | 'user-provided';
  packageVariantId?: string;
  packageQuantity?: number;
}

export const marketplaceCategories: MarketplaceCategory[] = [
  {
    id: 'fertilizers',
    name: { en: 'Fertilizers', bn: 'সার' },
    description: { en: 'Organic, chemical and soil nutrition', bn: 'জৈব, রাসায়নিক ও মাটির পুষ্টি' },
    subcategories: [
      { en: 'Organic fertilizer', bn: 'জৈব সার' },
      { en: 'Nitrogen fertilizer', bn: 'নাইট্রোজেন সার' },
      { en: 'Phosphate fertilizer', bn: 'ফসফেট সার' },
      { en: 'Potash fertilizer', bn: 'পটাশ সার' },
      { en: 'Micronutrients', bn: 'অনুখাদ্য' },
      { en: 'Compost & vermicompost', bn: 'কম্পোস্ট ও ভার্মি কম্পোস্ট' },
    ],
  },
  {
    id: 'seeds',
    name: { en: 'Seeds', bn: 'বীজ' },
    description: { en: 'Rice, wheat, vegetable and fruit seeds', bn: 'ধান, গম, সবজি ও ফলের বীজ' },
    subcategories: [
      { en: 'Rice seeds', bn: 'ধানের বীজ' },
      { en: 'Wheat seeds', bn: 'গমের বীজ' },
      { en: 'Vegetable seeds', bn: 'সবজির বীজ' },
      { en: 'Fruit seeds', bn: 'ফলের বীজ' },
      { en: 'Hybrid seeds', bn: 'হাইব্রিড বীজ' },
      { en: 'High-yielding varieties', bn: 'উচ্চফলনশীল জাত' },
    ],
  },
  {
    id: 'pesticides',
    name: { en: 'Pesticides', bn: 'কীটনাশক ও বালাইনাশক' },
    description: { en: 'Chemical and biological crop protection', bn: 'রাসায়নিক ও জৈব ফসল সুরক্ষা' },
    subcategories: [
      { en: 'Insecticides', bn: 'কীটনাশক' },
      { en: 'Fungicides', bn: 'ছত্রাকনাশক' },
      { en: 'Herbicides', bn: 'আগাছানাশক' },
      { en: 'Bactericides', bn: 'ব্যাকটেরিয়ানাশক' },
      { en: 'Biological pesticides', bn: 'জৈব বালাইনাশক' },
      { en: 'Organic pest control', bn: 'জৈব পোকা দমন' },
    ],
  },
  {
    id: 'tools',
    name: { en: 'Farming Tools', bn: 'কৃষি সরঞ্জাম' },
    description: { en: 'Hand tools, sprayers and harvesting tools', bn: 'হাতের যন্ত্র, স্প্রেয়ার ও ফসল কাটার সরঞ্জাম' },
    subcategories: [
      { en: 'Hand tools', bn: 'হাতের সরঞ্জাম' },
      { en: 'Spades & shovels', bn: 'কোদাল ও বেলচা' },
      { en: 'Sickles', bn: 'কাস্তে' },
      { en: 'Sprayers', bn: 'স্প্রেয়ার' },
      { en: 'Pruning tools', bn: 'ছাঁটাইয়ের সরঞ্জাম' },
      { en: 'Harvesting tools', bn: 'ফসল কাটার সরঞ্জাম' },
    ],
  },
  {
    id: 'irrigation',
    name: { en: 'Irrigation Equipment', bn: 'সেচ সরঞ্জাম' },
    description: { en: 'Pumps, pipes, sprinklers and drip kits', bn: 'পাম্প, পাইপ, স্প্রিংকলার ও ড্রিপ কিট' },
    subcategories: [
      { en: 'Water pumps', bn: 'পানির পাম্প' },
      { en: 'Irrigation pipes', bn: 'সেচের পাইপ' },
      { en: 'Sprinklers', bn: 'স্প্রিংকলার' },
      { en: 'Drip irrigation', bn: 'ড্রিপ সেচ' },
      { en: 'Watering equipment', bn: 'পানি দেওয়ার সরঞ্জাম' },
    ],
  },
  {
    id: 'machinery',
    name: { en: 'Agricultural Machinery', bn: 'কৃষি যন্ত্রপাতি' },
    description: { en: 'Small machines for field work', bn: 'মাঠের কাজের ছোট যন্ত্র' },
    subcategories: [
      { en: 'Power tillers', bn: 'পাওয়ার টিলার' },
      { en: 'Seed planters', bn: 'বীজ বপনের যন্ত্র' },
      { en: 'Harvesting equipment', bn: 'ফসল কাটার যন্ত্র' },
      { en: 'Small machinery', bn: 'ছোট কৃষি যন্ত্র' },
    ],
  },
  {
    id: 'plant-care',
    name: { en: 'Plant Care & Others', bn: 'গাছের যত্ন ও অন্যান্য' },
    description: { en: 'Soil care, plant nutrition and accessories', bn: 'মাটির যত্ন, উদ্ভিদ পুষ্টি ও আনুষঙ্গিক সামগ্রী' },
    subcategories: [
      { en: 'Plant growth products', bn: 'উদ্ভিদ বৃদ্ধির উপকরণ' },
      { en: 'Soil conditioners', bn: 'মাটি উন্নয়ন উপকরণ' },
      { en: 'Plant nutrition', bn: 'উদ্ভিদ পুষ্টি' },
      { en: 'Gardening supplies', bn: 'বাগানের সরঞ্জাম' },
      { en: 'Protective equipment', bn: 'সুরক্ষা সরঞ্জাম' },
      { en: 'Farming accessories', bn: 'কৃষি আনুষঙ্গিক সামগ্রী' },
    ],
  },
];

const demoMerchant = 'KrishiBondhu Demo Store';

export const agriculturalProducts: MarketplaceProduct[] = [
  {
    id: 'compost-demo',
    name: { en: 'Organic Compost Blend (Demo)', bn: 'জৈব কম্পোস্ট মিশ্রণ (ডেমো)' },
    brand: 'GrowWell Sample',
    category: 'fertilizers',
    productType: { en: 'Compost & vermicompost', bn: 'কম্পোস্ট ও ভার্মি কম্পোস্ট' },
    description: { en: 'A sample organic soil amendment listing for the marketplace prototype.', bn: 'মার্কেটপ্লেস প্রোটোটাইপের জন্য নমুনা জৈব মাটি উন্নয়ন উপকরণ।' },
    variants: [{ id: '1kg', size: { en: '1 kg bag', bn: '১ কেজি ব্যাগ' }, price: 180, compareAtPrice: 220 }, { id: '5kg', size: { en: '5 kg bag', bn: '৫ কেজি ব্যাগ' }, price: 650, compareAtPrice: 750 }],
    availability: 'available', cropIds: ['rice', 'potato', 'tomato', 'chili', 'wheat', 'mango'], keywords: ['organic', 'soil', 'compost', 'জৈব', 'মাটি'],
    merchant: demoMerchant, demoRating: { score: 4.7, reviewCount: 48 }, featured: true, bestSeller: true, popularity: 96, addedAt: '2026-10-12',
  },
  {
    id: 'nitrogen-demo',
    name: { en: 'Nitrogen Fertilizer Sample', bn: 'নাইট্রোজেন সার নমুনা' },
    brand: 'FieldMate Sample',
    category: 'fertilizers',
    productType: { en: 'Nitrogen fertilizer', bn: 'নাইট্রোজেন সার' },
    description: { en: 'Demonstration listing only. Composition and crop-specific use are not verified.', bn: 'শুধু ডেমো তালিকা। উপাদান ও ফসলভিত্তিক ব্যবহার যাচাই করা হয়নি।' },
    variants: [{ id: '1kg', size: { en: '1 kg pack', bn: '১ কেজি প্যাক' }, price: 160 }, { id: '5kg', size: { en: '5 kg pack', bn: '৫ কেজি প্যাক' }, price: 620 }],
    availability: 'available', cropIds: ['rice', 'potato', 'tomato', 'chili', 'wheat'], keywords: ['nitrogen', 'fertilizer', 'সার'],
    merchant: demoMerchant, bestSeller: true, popularity: 92, addedAt: '2026-09-20',
  },
  {
    id: 'potash-demo',
    name: { en: 'Potash Fertilizer Sample', bn: 'পটাশ সার নমুনা' },
    brand: 'GrowWell Sample',
    category: 'fertilizers',
    productType: { en: 'Potash fertilizer', bn: 'পটাশ সার' },
    description: { en: 'Sample marketplace product. Nutrient analysis is not supplied.', bn: 'মার্কেটপ্লেসের নমুনা পণ্য। পুষ্টি উপাদানের বিশ্লেষণ দেওয়া নেই।' },
    variants: [{ id: '1kg', size: { en: '1 kg pack', bn: '১ কেজি প্যাক' }, price: 230 }, { id: '5kg', size: { en: '5 kg pack', bn: '৫ কেজি প্যাক' }, price: 900 }],
    availability: 'limited', cropIds: ['rice', 'potato', 'tomato', 'chili', 'wheat'], keywords: ['potash', 'fertilizer', 'পটাশ', 'সার'],
    merchant: demoMerchant, popularity: 72, addedAt: '2026-08-06',
  },
  {
    id: 'rice-seed-demo',
    name: { en: 'Rice Seed Packet (Demo)', bn: 'ধানের বীজ প্যাকেট (ডেমো)' },
    brand: 'AgroSeed Sample',
    category: 'seeds',
    productType: { en: 'Rice seeds', bn: 'ধানের বীজ' },
    description: { en: 'Sample seed listing. Variety, germination and certification details are not verified.', bn: 'নমুনা বীজের তালিকা। জাত, অঙ্কুরোদ্গম ও সনদের তথ্য যাচাই করা হয়নি।' },
    variants: [{ id: '1kg', size: { en: '1 kg packet', bn: '১ কেজি প্যাকেট' }, price: 420 }, { id: '5kg', size: { en: '5 kg sack', bn: '৫ কেজি বস্তা' }, price: 1850 }],
    availability: 'available', cropIds: ['rice'], keywords: ['rice', 'paddy', 'seed', 'ধান', 'বীজ'],
    merchant: demoMerchant, demoRating: { score: 4.6, reviewCount: 31 }, featured: true, popularity: 88, addedAt: '2026-11-02',
  },
  {
    id: 'vegetable-seed-demo',
    name: { en: 'Mixed Vegetable Seeds (Demo)', bn: 'মিশ্র সবজির বীজ (ডেমো)' },
    brand: 'AgroSeed Sample',
    category: 'seeds',
    productType: { en: 'Vegetable seeds', bn: 'সবজির বীজ' },
    description: { en: 'Small demonstration seed pack; variety and germination data are not supplied.', bn: 'নমুনা ছোট বীজের প্যাক। জাত ও অঙ্কুরোদ্গমের তথ্য নেই।' },
    variants: [{ id: '10g', size: { en: '10 g packet', bn: '১০ গ্রাম প্যাকেট' }, price: 95 }, { id: '50g', size: { en: '50 g packet', bn: '৫০ গ্রাম প্যাকেট' }, price: 340 }],
    availability: 'available', cropIds: ['tomato', 'chili'], keywords: ['vegetable', 'seed', 'সবজি', 'বীজ'],
    merchant: demoMerchant, newArrival: true, popularity: 78, addedAt: '2026-11-18',
  },
  {
    id: 'hybrid-tomato-seed-demo',
    name: { en: 'Hybrid Tomato Seed Sample', bn: 'হাইব্রিড টমেটো বীজ নমুনা' },
    brand: 'FieldMate Sample',
    category: 'seeds',
    productType: { en: 'Hybrid seeds', bn: 'হাইব্রিড বীজ' },
    description: { en: 'Demonstration listing. No yield or germination claims are made.', bn: 'ডেমো তালিকা। ফলন বা অঙ্কুরোদ্গমের কোনো দাবি করা হচ্ছে না।' },
    variants: [{ id: '10g', size: { en: '10 g packet', bn: '১০ গ্রাম প্যাকেট' }, price: 260 }],
    availability: 'limited', cropIds: ['tomato'], keywords: ['tomato', 'hybrid', 'seed', 'টমেটো', 'হাইব্রিড', 'বীজ'],
    merchant: demoMerchant, demoRating: { score: 4.4, reviewCount: 16 }, newArrival: true, popularity: 69, addedAt: '2026-11-26',
  },
  {
    id: 'mancozeb-demo',
    name: { en: 'Mancozeb 75% WP (Demo Listing)', bn: 'ম্যানকোজেব ৭৫% WP (ডেমো তালিকা)' },
    brand: 'CropCare Sample',
    category: 'pesticides',
    productType: { en: 'Fungicide', bn: 'ছত্রাকনাশক' },
    description: { en: 'Sample listing linked to matching treatment identifiers. Product registration and label details are not verified.', bn: 'মিল থাকা চিকিৎসা-আইডির সঙ্গে যুক্ত নমুনা তালিকা। পণ্যের নিবন্ধন ও লেবেলের তথ্য যাচাই করা হয়নি।' },
    variants: [{ id: '250g', size: { en: '250 g pack', bn: '২৫০ গ্রাম প্যাক' }, price: 420, compareAtPrice: 500 }, { id: '500g', size: { en: '500 g pack', bn: '৫০০ গ্রাম প্যাক' }, price: 790, compareAtPrice: 890 }],
    availability: 'available', cropIds: ['rice', 'potato', 'tomato', 'chili', 'mango'], targetDiseaseIds: ['potato', 'rice-brown-spot', 'tomato-early-blight', 'chili-anthracnose', 'mango-anthracnose'],
    treatmentIds: ['mancozeb-75wp'], activeIngredients: ['Mancozeb 75% WP'], keywords: ['fungicide', 'late blight', 'brown spot', 'mancozeb', 'ছত্রাকনাশক'],
    safetyNotice: { en: 'No dosage or safety claim is provided. Verify the exact registered product label and local approval before use.', bn: 'কোনো মাত্রা বা নিরাপত্তার দাবি দেওয়া নেই। ব্যবহারের আগে নির্দিষ্ট নিবন্ধিত পণ্যের লেবেল ও স্থানীয় অনুমোদন যাচাই করুন।' },
    merchant: demoMerchant, demoRating: { score: 4.5, reviewCount: 22 }, featured: true, bestSeller: true, popularity: 98, addedAt: '2026-10-27',
  },
  {
    id: 'tricyclazole-demo',
    name: { en: 'Tricyclazole 75% WP (Demo Listing)', bn: 'ট্রাইসাইক্লাজল ৭৫% WP (ডেমো তালিকা)' },
    brand: 'CropCare Sample',
    category: 'pesticides',
    productType: { en: 'Fungicide', bn: 'ছত্রাকনাশক' },
    description: { en: 'Sample listing associated with the rice-blast treatment identifier; label and registration are not verified.', bn: 'ধানের ব্লাস্টের চিকিৎসা-আইডির সঙ্গে যুক্ত নমুনা তালিকা; লেবেল ও নিবন্ধন যাচাই করা হয়নি।' },
    variants: [{ id: '100g', size: { en: '100 g pack', bn: '১০০ গ্রাম প্যাক' }, price: 320 }],
    availability: 'available', cropIds: ['rice'], targetDiseaseIds: ['rice'], treatmentIds: ['tricyclazole-75wp'],
    activeIngredients: ['Tricyclazole 75% WP'], keywords: ['rice blast', 'fungicide', 'tricyclazole', 'ধানের ব্লাস্ট'],
    safetyNotice: { en: 'No dosage or safety claim is provided. Verify the exact registered product label and local approval before use.', bn: 'কোনো মাত্রা বা নিরাপত্তার দাবি দেওয়া নেই। ব্যবহারের আগে নির্দিষ্ট নিবন্ধিত পণ্যের লেবেল ও স্থানীয় অনুমোদন যাচাই করুন।' },
    merchant: demoMerchant, newArrival: true, popularity: 74, addedAt: '2026-11-25',
  },
  {
    id: 'cymoxanil-mancozeb-demo',
    name: { en: 'Cymoxanil + Mancozeb (Demo Listing)', bn: 'সাইমোক্সানিল + ম্যানকোজেব (ডেমো তালিকা)' },
    brand: 'CropCare Sample',
    category: 'pesticides',
    productType: { en: 'Fungicide', bn: 'ছত্রাকনাশক' },
    description: { en: 'Sample product record linked only to the matching treatment identifier.', bn: 'শুধু মিল থাকা চিকিৎসা-আইডির সঙ্গে যুক্ত নমুনা পণ্য রেকর্ড।' },
    variants: [{ id: '250g', size: { en: '250 g pack', bn: '২৫০ গ্রাম প্যাক' }, price: 520 }],
    availability: 'limited', cropIds: ['potato'], targetDiseaseIds: ['potato'], treatmentIds: ['cymoxanil-mancozeb'],
    activeIngredients: ['Cymoxanil', 'Mancozeb'], keywords: ['late blight', 'fungicide', 'সাইমোক্সানিল', 'ম্যানকোজেব'],
    safetyNotice: { en: 'No dosage or safety claim is provided. Verify the exact registered product label and local approval before use.', bn: 'কোনো মাত্রা বা নিরাপত্তার দাবি দেওয়া নেই। ব্যবহারের আগে নির্দিষ্ট নিবন্ধিত পণ্যের লেবেল ও স্থানীয় অনুমোদন যাচাই করুন।' },
    merchant: demoMerchant, popularity: 76, addedAt: '2026-10-05',
  },
  {
    id: 'trichoderma-demo',
    name: { en: 'Trichoderma Bio-Protection (Demo)', bn: 'ট্রাইকোডার্মা জৈব সুরক্ষা (ডেমো)' },
    brand: 'BioField Sample',
    category: 'pesticides',
    productType: { en: 'Biological pesticide', bn: 'জৈব বালাইনাশক' },
    description: { en: 'Demonstration biological crop-protection listing. Formulation and use directions are not verified.', bn: 'জৈব ফসল সুরক্ষার ডেমো তালিকা। ফর্মুলেশন ও ব্যবহারের নির্দেশনা যাচাই করা হয়নি।' },
    variants: [{ id: '250g', size: { en: '250 g pack', bn: '২৫০ গ্রাম প্যাক' }, price: 380 }],
    availability: 'available', cropIds: ['rice', 'potato', 'tomato', 'chili', 'wheat', 'mango'],
    treatmentIds: ['trichoderma-bio'], activeIngredients: ['Trichoderma spp.'], keywords: ['biological', 'biofungicide', 'জৈব'],
    safetyNotice: { en: 'Check the exact product label for crop suitability and handling. No application rate is supplied.', bn: 'ফসল উপযোগিতা ও ব্যবহারের জন্য নির্দিষ্ট পণ্যের লেবেল দেখুন। প্রয়োগের মাত্রা দেওয়া নেই।' },
    merchant: demoMerchant, demoRating: { score: 4.8, reviewCount: 14 }, bestSeller: true, popularity: 83, addedAt: '2026-10-16',
  },
  {
    id: 'bacillus-demo',
    name: { en: 'Bacillus Bio-Protection (Demo)', bn: 'ব্যাসিলাস জৈব সুরক্ষা (ডেমো)' },
    brand: 'BioField Sample',
    category: 'pesticides',
    productType: { en: 'Biological pesticide', bn: 'জৈব বালাইনাশক' },
    description: { en: 'Sample biological listing linked to the matching treatment identifier.', bn: 'মিল থাকা চিকিৎসা-আইডির সঙ্গে যুক্ত নমুনা জৈব তালিকা।' },
    variants: [{ id: '250ml', size: { en: '250 ml bottle', bn: '২৫০ মিলি বোতল' }, price: 450 }],
    availability: 'available', cropIds: ['potato', 'tomato', 'chili', 'mango'], treatmentIds: ['bacillus-bio'],
    activeIngredients: ['Bacillus spp.'], keywords: ['biological', 'biofungicide', 'ব্যাসিলাস', 'জৈব'],
    safetyNotice: { en: 'Check the exact product label for crop suitability and handling. No application rate is supplied.', bn: 'ফসল উপযোগিতা ও ব্যবহারের জন্য নির্দিষ্ট পণ্যের লেবেল দেখুন। প্রয়োগের মাত্রা দেওয়া নেই।' },
    merchant: demoMerchant, popularity: 71, addedAt: '2026-09-29',
  },
  {
    id: 'sprayer-demo',
    name: { en: 'Hand Pressure Sprayer (Demo)', bn: 'হাতে চালিত প্রেসার স্প্রেয়ার (ডেমো)' },
    brand: 'FieldMate Sample',
    category: 'tools',
    productType: { en: 'Sprayers', bn: 'স্প্রেয়ার' },
    description: { en: 'Demonstration hand sprayer listing. Capacity and materials are not verified.', bn: 'হাতে চালিত স্প্রেয়ারের ডেমো তালিকা। ধারণক্ষমতা ও উপাদান যাচাই করা হয়নি।' },
    variants: [{ id: '2L', size: { en: '2 L sample unit', bn: '২ লিটার নমুনা ইউনিট' }, price: 650 }],
    availability: 'available', cropIds: ['rice', 'potato', 'tomato', 'chili', 'wheat', 'mango'], keywords: ['sprayer', 'spray', 'স্প্রেয়ার'],
    merchant: demoMerchant, demoRating: { score: 4.3, reviewCount: 27 }, featured: true, popularity: 87, addedAt: '2026-11-12',
  },
  {
    id: 'hand-tools-demo',
    name: { en: 'Field Hand-Tool Set (Demo)', bn: 'মাঠের হাতের যন্ত্রের সেট (ডেমো)' },
    brand: 'FieldMate Sample',
    category: 'tools',
    productType: { en: 'Hand tools', bn: 'হাতের সরঞ্জাম' },
    description: { en: 'Sample listing of common field tools. Tool count and materials are not specified.', bn: 'সাধারণ মাঠের সরঞ্জামের নমুনা তালিকা। যন্ত্রের সংখ্যা ও উপাদান নির্দিষ্ট নয়।' },
    variants: [{ id: 'set', size: { en: '1 demo set', bn: '১টি ডেমো সেট' }, price: 990 }],
    availability: 'available', cropIds: ['rice', 'potato', 'tomato', 'chili', 'wheat', 'mango'], keywords: ['hand tool', 'spade', 'shovel', 'কোদাল', 'সরঞ্জাম'],
    merchant: demoMerchant, popularity: 69, addedAt: '2026-08-19',
  },
  {
    id: 'sickle-demo',
    name: { en: 'Harvest Sickle (Demo)', bn: 'ফসল কাটার কাস্তে (ডেমো)' },
    brand: 'FieldMate Sample',
    category: 'tools',
    productType: { en: 'Harvesting tools', bn: 'ফসল কাটার সরঞ্জাম' },
    description: { en: 'Demonstration listing. Blade material and dimensions are not verified.', bn: 'ডেমো তালিকা। ব্লেডের উপাদান ও মাপ যাচাই করা হয়নি।' },
    variants: [{ id: 'single', size: { en: '1 piece', bn: '১টি' }, price: 320 }],
    availability: 'limited', cropIds: ['rice', 'wheat'], keywords: ['sickle', 'harvesting', 'কাস্তে', 'ফসল কাটা'],
    merchant: demoMerchant, newArrival: true, popularity: 66, addedAt: '2026-11-28',
  },
  {
    id: 'drip-kit-demo',
    name: { en: 'Drip Irrigation Starter Kit (Demo)', bn: 'ড্রিপ সেচ স্টার্টার কিট (ডেমো)' },
    brand: 'AquaField Sample',
    category: 'irrigation',
    productType: { en: 'Drip irrigation', bn: 'ড্রিপ সেচ' },
    description: { en: 'Sample irrigation kit listing. Coverage and flow specifications are not supplied.', bn: 'নমুনা সেচ কিটের তালিকা। সেচের আওতা ও প্রবাহের বিবরণ নেই।' },
    variants: [{ id: 'starter', size: { en: 'Starter kit', bn: 'স্টার্টার কিট' }, price: 1890 }],
    availability: 'available', cropIds: ['tomato', 'chili', 'mango'], keywords: ['drip', 'irrigation', 'সেচ'],
    merchant: demoMerchant, demoRating: { score: 4.6, reviewCount: 19 }, featured: true, popularity: 80, addedAt: '2026-10-30',
  },
  {
    id: 'sprinkler-demo',
    name: { en: 'Field Sprinkler Set (Demo)', bn: 'মাঠের স্প্রিংকলার সেট (ডেমো)' },
    brand: 'AquaField Sample',
    category: 'irrigation',
    productType: { en: 'Sprinklers', bn: 'স্প্রিংকলার' },
    description: { en: 'Demonstration sprinkler listing. Spray radius and pressure requirements are not verified.', bn: 'ডেমো স্প্রিংকলার তালিকা। সেচের ব্যাসার্ধ ও চাপের প্রয়োজন যাচাই করা হয়নি।' },
    variants: [{ id: 'set', size: { en: '1 demo set', bn: '১টি ডেমো সেট' }, price: 980 }],
    availability: 'available', cropIds: ['rice', 'potato', 'tomato', 'wheat'], keywords: ['sprinkler', 'irrigation', 'স্প্রিংকলার'],
    merchant: demoMerchant, popularity: 73, addedAt: '2026-09-08',
  },
  {
    id: 'water-pump-demo',
    name: { en: 'Small Water Pump (Demo Listing)', bn: 'ছোট পানির পাম্প (ডেমো তালিকা)' },
    brand: 'AquaField Sample',
    category: 'irrigation',
    productType: { en: 'Water pumps', bn: 'পানির পাম্প' },
    description: { en: 'Sample pump listing. Power, flow rate, fuel and warranty details are not verified.', bn: 'নমুনা পাম্পের তালিকা। ক্ষমতা, প্রবাহ, জ্বালানি ও ওয়ারেন্টির তথ্য যাচাই করা হয়নি।' },
    variants: [{ id: 'unit', size: { en: '1 demo unit', bn: '১টি ডেমো ইউনিট' }, price: 8500 }],
    availability: 'limited', cropIds: ['rice', 'potato', 'tomato', 'chili', 'wheat', 'mango'], keywords: ['pump', 'water', 'পাম্প', 'পানি'],
    merchant: demoMerchant, popularity: 61, addedAt: '2026-07-14',
  },
  {
    id: 'seed-planter-demo',
    name: { en: 'Manual Seed Planter (Demo)', bn: 'হাতে চালিত বীজ বপন যন্ত্র (ডেমো)' },
    brand: 'AgroTools Sample',
    category: 'machinery',
    productType: { en: 'Seed planters', bn: 'বীজ বপনের যন্ত্র' },
    description: { en: 'Sample small-machine listing. Row spacing and crop compatibility are not verified.', bn: 'ছোট যন্ত্রের নমুনা তালিকা। সারির দূরত্ব ও ফসল উপযোগিতা যাচাই করা হয়নি।' },
    variants: [{ id: 'unit', size: { en: '1 demo unit', bn: '১টি ডেমো ইউনিট' }, price: 3900 }],
    availability: 'limited', cropIds: ['rice', 'wheat'], keywords: ['planter', 'seed machine', 'বীজ বপন', 'যন্ত্র'],
    merchant: demoMerchant, newArrival: true, popularity: 58, addedAt: '2026-11-30',
  },
  {
    id: 'power-tiller-demo',
    name: { en: 'Compact Power Tiller (Demo Listing)', bn: 'কমপ্যাক্ট পাওয়ার টিলার (ডেমো তালিকা)' },
    brand: 'AgroTools Sample',
    category: 'machinery',
    productType: { en: 'Power tillers', bn: 'পাওয়ার টিলার' },
    description: { en: 'Demonstration machinery listing. Engine, dimensions, warranty and service information are not supplied.', bn: 'ডেমো যন্ত্রপাতির তালিকা। ইঞ্জিন, মাপ, ওয়ারেন্টি ও সার্ভিসের তথ্য দেওয়া নেই।' },
    variants: [{ id: 'unit', size: { en: '1 demo unit', bn: '১টি ডেমো ইউনিট' }, price: 78000 }],
    availability: 'unavailable', cropIds: ['rice', 'potato', 'wheat'], keywords: ['power tiller', 'machinery', 'পাওয়ার টিলার', 'যন্ত্র'],
    merchant: demoMerchant, popularity: 57, addedAt: '2026-06-22',
  },
  {
    id: 'soil-conditioner-demo',
    name: { en: 'Soil Conditioner Sample', bn: 'মাটি উন্নয়ন উপকরণ নমুনা' },
    brand: 'GrowWell Sample',
    category: 'plant-care',
    productType: { en: 'Soil conditioners', bn: 'মাটি উন্নয়ন উপকরণ' },
    description: { en: 'Demo listing. Ingredients and crop-specific directions are not supplied.', bn: 'ডেমো তালিকা। উপাদান ও ফসলভিত্তিক নির্দেশনা দেওয়া নেই।' },
    variants: [{ id: '1kg', size: { en: '1 kg pack', bn: '১ কেজি প্যাক' }, price: 260 }],
    availability: 'available', cropIds: ['rice', 'potato', 'tomato', 'chili', 'wheat', 'mango'], keywords: ['soil conditioner', 'soil', 'মাটি', 'উন্নয়ন'],
    merchant: demoMerchant, popularity: 64, addedAt: '2026-10-04',
  },
  {
    id: 'protective-gloves-demo',
    name: { en: 'Farm Work Gloves (Demo)', bn: 'কৃষিকাজের গ্লাভস (ডেমো)' },
    brand: 'FieldMate Sample',
    category: 'plant-care',
    productType: { en: 'Protective equipment', bn: 'সুরক্ষা সরঞ্জাম' },
    description: { en: 'Sample protective-equipment listing. Material and chemical-protection rating are not verified.', bn: 'নমুনা সুরক্ষা সরঞ্জামের তালিকা। উপাদান ও রাসায়নিক সুরক্ষার মান যাচাই করা হয়নি।' },
    variants: [{ id: 'pair', size: { en: '1 pair', bn: '১ জোড়া' }, price: 150 }],
    availability: 'available', cropIds: ['rice', 'potato', 'tomato', 'chili', 'wheat', 'mango'], keywords: ['gloves', 'protective equipment', 'গ্লাভস', 'সুরক্ষা'],
    merchant: demoMerchant, newArrival: true, popularity: 84, addedAt: '2026-11-21',
  },
  {
    id: 'seedling-tray-demo',
    name: { en: 'Seedling Tray Set (Demo)', bn: 'চারা ট্রে সেট (ডেমো)' },
    brand: 'GrowWell Sample',
    category: 'plant-care',
    productType: { en: 'Gardening supplies', bn: 'বাগানের সরঞ্জাম' },
    description: { en: 'Sample nursery accessory. Cell count and material are not supplied.', bn: 'নমুনা নার্সারি আনুষঙ্গিক। ঘরের সংখ্যা ও উপাদান দেওয়া নেই।' },
    variants: [{ id: '5pc', size: { en: '5 tray set', bn: '৫টি ট্রের সেট' }, price: 340 }],
    availability: 'available', cropIds: ['tomato', 'chili'], keywords: ['seedling', 'tray', 'nursery', 'চারা', 'ট্রে'],
    merchant: demoMerchant, demoRating: { score: 4.2, reviewCount: 11 }, popularity: 62, addedAt: '2026-08-28',
  },
];

export function getRecommendedProducts(recommendation: ProductRecommendationContext | null): MarketplaceProduct[] {
  if (!recommendation) return [];
  return agriculturalProducts.filter((product) => product.treatmentIds?.includes(recommendation.treatmentId));
}

export function formatMarketplacePrice(amount: number, lang: Language): string {
  const formatted = new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-BD', { maximumFractionDigits: 0 }).format(amount);
  return `৳${formatted}`;
}

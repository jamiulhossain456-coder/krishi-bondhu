import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Activity, AlertTriangle, BookOpenCheck, Calculator, CheckCircle2, Clock3, Eye, FlaskConical, Info, Leaf, RotateCw, ShieldAlert, Sparkles, Trash2 } from 'lucide-react';
import type { DiagnosisKey, Language } from '../types';
import { agriculturalProducts, formatMarketplacePrice, type ProductRecommendationContext } from '../data/agriculturalProducts';
import {
  areaInDecimals,
  cropTypes,
  diagnosisFromImageName,
  diseaseKnowledge,
  getDisease,
  HISTORY_STORAGE_KEY,
  localize,
  readDiagnosisHistory,
  type AreaUnit,
  type CropType,
  type DiagnosisHistoryEntry,
  type PesticideAmountUnit,
  writeDiagnosisHistory,
} from '../lib/cropDisease';
import { calculatePesticideAmount, calculatePurchasePackage } from '../lib/pesticideCalculator';
import { t } from '../lib/i18n';
import LeafDropzone, { DiseaseSamplePicker } from '../components/LeafDropzone';
import AudioButton from '../components/AudioButton';
import { Card, PrimaryButton, SectionTitle, SmallTag } from '../components/ui';
import TreatmentAdvice from '../components/doctor/TreatmentAdvice';
import ConsultantChatPopup, { type ConsultationContext } from '../components/doctor/ConsultantChatPopup';
import { Modal } from '../components/ui/Modal';

type ResultSection = 'disease' | 'treatment' | 'marketplace';

type Props = {
  lang: Language;
  diagnosis: DiagnosisKey;
  onDiagnosis: (value: DiagnosisKey) => void;
  land: number;
  onLandChange: (value: number) => void;
  filename: string | null;
  imageFile: File | null;
  onFile: (file: File | null) => void;
  profileId: string;
  audioPlaying: boolean;
  onAudio: () => void;
  onOrderPesticide: (recommendation: ProductRecommendationContext) => void;
  onToast: (message: string) => void;
};

type ColorTone = { brown: number; yellow: number; dark: number };
type AreaFieldLabels = {
  area: string;
  unit: string;
  decimal: string;
  katha: string;
  bigha: string;
  acre: string;
  hectare: string;
  conversion: string;
};

const copy = {
  en: {
    userInput: 'User Input', inputDescription: 'Enter a crop name to see its existing disease samples. A photo is optional.', photoMethod: 'Method 1 · Optional crop photo', photoTitle: 'Upload a crop photo', photoDescription: 'Add a leaf photo for local image analysis, or select a disease sample instead.',
    cropName: 'Enter Crop Name', cropNamePlaceholder: 'e.g. rice, potato, tomato, chili…', cropNameHint: 'Choose a crop suggestion or type its Bengali or English name.', relatedDiseases: 'Related disease samples', unsupportedCrop: 'No disease samples are currently available for this crop.', cropType: 'Crop type', area: 'Affected land area', unit: 'Unit', decimal: 'Shotok / Shotangsho / Decimal', katha: 'Katha', bigha: 'Bigha', acre: 'Acre', hectare: 'Hectare',
    conversion: '1 Decimal = 435.6 sq ft · 1 Katha ≈ 1.65 Decimals · 1 Bigha = 33 Decimals · 1 Acre = 100 Decimals · 1 Hectare ≈ 247.11 Decimals', diagnosisButton: 'Run Disease Diagnosis',
    scanBusy: 'Scanning sample…', scanLabel: 'Local demo scan', noImage: 'A sample rule will be used unless you add a photo.', photoLocal: 'This image stays on this device; local filename and colour-tone rules only.',
    diagnosisResults: 'Section 1 · Disease Information & Infection Intensity', sectionTwo: 'Section 2 · Cure, Generated Amount, Prevention & How to Apply', sectionThree: 'Section 3 · Pesticide Calculator & Quick Order',
    selectSection: 'Select a section to explore your crop diagnosis.', noDiagnosis: 'No diagnosis result is available yet. Upload a crop image or choose a sample, then run the diagnosis.',
    generateAmount: 'Review treatment details', amountUpdated: 'Treatment quantities are not generated because verified product-label rates are unavailable.',
    pesticide: 'Recommended pesticide', selectPesticide: 'Select a recommended pesticide', noPesticides: 'No pesticide is listed for this diagnosis.',
    cropLabel: 'Crop', diseaseLabel: 'Detected disease', severityLabel: 'Infection intensity', formulationLabel: 'Active ingredient / formulation', categoryLabel: 'Product category',
    dosageLabel: 'Existing example dose', demoPackages: 'Marketplace demo packages & prices', noExactProduct: 'No exact marketplace product is linked to this treatment ID. No substitute is shown.',
    ambiguousProduct: 'More than one product uses this treatment ID. Automatic product selection is unavailable; no substitute is shown.',
    doseMissingNotice: 'No verified area-based dosage is stored for this pesticide. Enter the dosage from its exact product label; the example rate above is not used.',
    manualDoseTitle: 'Enter dosage from product label', manualDoseValue: 'Dosage value', doseUnitLabel: 'Dosage unit', doseBasisLabel: 'Dosage basis',
    doseUnitMl: 'Millilitre (ml)', doseUnitL: 'Litre (l)', doseUnitG: 'Gram (g)', doseUnitKg: 'Kilogram (kg)',
    manualDoseNotice: 'User-provided label value; it has not been independently verified.',
    verifiedDoseSource: 'Verified local product-label dosage', manualDoseSource: 'User-provided (not independently verified)',
    calculationResultTitle: 'Required pesticide amount', resultAmount: 'Total required amount', resultLand: 'Total land area', resultDose: 'Dosage used',
    packageEstimate: 'Marketplace package estimate', packageEstimateUnavailable: 'No matching package-size unit is available; choose a package manually after reviewing the label.',
    invalidLand: 'Enter a land area greater than zero and no more than 1,000 in the selected unit.',
    missingDose: 'Enter the dosage value shown on the product label.',
    invalidDose: 'Dosage must be a valid number greater than zero.',
    invalidCalculation: 'These values are outside the calculator’s supported numeric range. Check the area and dosage.',
    calculateAmount: 'Calculate required amount', orderQuantity: 'Order This Quantity',
    marketplaceOrderNotice: 'Calculate a valid amount first. The exact product, application quantity and compatible package estimate will carry to product details; package prices are demo data.',
    fieldDemo: 'Local rule-based demo · not a laboratory or AI diagnosis',
    identification: 'Disease identification', pathogen: 'Pathogen category', confidence: 'Demo match score',
    intensity: 'Infection intensity', mild: 'Low / Mild', moderate: 'Moderate', severe: 'High / Severe',
    infectedFoliage: 'Estimated affected foliage', visualEstimate: 'Rough local image-tone estimate; not a measured plant-area assessment.',
    urgency: 'Urgency', symptoms: 'Observed symptoms', triggers: 'Causes & environmental triggers',
    prevention: 'Crop-loss risk & prevention', cure: 'Cure, dosage & application', options: 'Suggested treatment options',
    totalWater: 'Estimated spray-water volume', perLitre: 'Illustrative dilution range', totalAmount: 'Calculated amount for this field',
    maximum: 'Calculated example ceiling', phi: 'Pre-harvest interval (PHI)', noPhi: 'No generic PHI — follow the exact product label.',
    steps: 'Application instructions', mix: '1. Mixing', timing: '2. Best spray time', coverage: '3. Coverage',
    repeat: '4. Repeat interval', ppe: '5. PPE & re-entry safety', harvest: '6. Harvest waiting period',
    alternative: 'Alternative suggested pesticides / treatments', save: 'Save diagnosis report', saved: 'Saved to recent scans',
    recent: 'Recent Crop Health Scans', noHistory: 'No saved diagnoses yet. Run a demo scan and save its report here.',
    restore: 'Open report', profile: 'Saved on this device for this profile', delete: 'Clear history',
    disclaimer: 'Safety notice: this prototype uses illustrative rule-based matches and example rates, not a validated diagnostic model or a registered Bangladesh label database. Do not mix or spray from these figures. Use a pesticide only when its exact local label lists this crop and disease; follow label rate, maximum applications, PPE, re-entry and PHI. Confirm diagnosis and treatment with a DAE/local extension officer.',
    capNote: 'Example calculation ceiling only — NOT a verified safe or registered maximum. The actual pack label always overrides this demo.',
    noSpray: 'No pesticide / spray amount is advised for this management option.',
    noChemicalCure: 'No curative pesticide is recommended for this condition.',
    historyError: 'Could not save history in this browser. Check storage availability and try again.',
    imageError: 'The photo could not be analyzed locally. The selected crop and filename rules were used instead.',
    matcher: 'Local filename + colour-tone heuristic', filenameOnly: 'Local filename rule only', confidenceNote: 'This score is illustrative, not model confidence.',
    dosageTitle: 'Safe-dosage planning calculator', dosageSub: 'Area-based arithmetic from example dilution rates; verify the exact product label first.',
    chooseTreatment: 'Treatment option', productType: 'Treatment type', organism: 'Likely pathogen',
    fieldTotal: 'Land area used', selectedFor: 'Selected treatment', noImageDetected: 'No photo uploaded; a selected sample rule is displayed.',
    openHistory: 'Recent scans', visualGuide: 'Use a close, well-lit leaf photo; symptoms can overlap across diseases.',
    removeHistoryConfirm: 'Clear all locally saved crop-health scans?', cancel: 'Cancel', confirmClear: 'Clear history', autoMode: 'Auto-detect from image',
    viewDisease: 'View Disease Details', viewTreatment: 'View Treatment & Prevention',
    imageObservations: 'Local image observations', noImageResult: 'No crop image was analyzed for this result.',
    imagePixels: (brown: number, yellow: number, dark: number) => `Color-pixel estimate (not a disease measurement): brown ${brown}%, yellow ${yellow}%, dark ${dark}%.`,
    imageLoaded: 'Uploaded image used by this local demo',
    diseaseImpact: 'Possible crop impact', diseaseImpactText: 'Disease symptoms can reduce healthy leaf area and plant vigor. Actual impact depends on crop stage and field conditions; this local demo does not measure yield loss.',
    amountUnavailable: 'No verified treatment quantity available',
    amountUnavailableText: 'The existing treatment data contains illustrative rates only. No product quantity is calculated or displayed. Check a locally registered product label and confirm with an agricultural extension officer.',
  },
  bn: {
    userInput: 'ব্যবহারকারীর ইনপুট', inputDescription: 'ফসলের নাম লিখলে সেই ফসলের বিদ্যমান রোগের নমুনা দেখাবে। ছবি দেওয়া ঐচ্ছিক।', photoMethod: 'পদ্ধতি ১ · ঐচ্ছিক ফসলের ছবি', photoTitle: 'ফসলের ছবি দিন', photoDescription: 'পাতার ছবি দিয়ে স্থানীয় বিশ্লেষণ করুন, অথবা রোগের নমুনা বেছে নিন।',
    cropName: 'ফসলের নাম লিখুন', cropNamePlaceholder: 'যেমন: ধান, আলু, টমেটো, মরিচ...', cropNameHint: 'পরামর্শ থেকে বাছুন অথবা বাংলায় বা ইংরেজিতে ফসলের নাম লিখুন।', relatedDiseases: 'সম্পর্কিত রোগ নির্বাচন করুন', unsupportedCrop: 'এই ফসলের জন্য বর্তমানে কোনো রোগের নমুনা পাওয়া যায়নি।', cropType: 'ফসলের ধরন', area: 'আক্রান্ত জমির পরিমাণ', unit: 'একক', decimal: 'শতক / শতাংশ / ডেসিমেল', katha: 'কাঠা', bigha: 'বিঘা', acre: 'একর', hectare: 'হেক্টর',
    conversion: '১ শতাংশ = ৪৩৫.৬ বর্গফুট · ১ কাঠা ≈ ১.৬৫ শতাংশ · ১ বিঘা = ৩৩ শতাংশ · ১ একর = ১০০ শতাংশ · ১ হেক্টর ≈ ২৪৭.১১ শতাংশ', diagnosisButton: 'ফসলের রোগ নির্ণয় করুন',
    scanBusy: 'ছবি পরীক্ষা হচ্ছে…', scanLabel: 'স্থানীয় ডেমো বিশ্লেষণ', noImage: 'ছবি না দিলে নমুনা নিয়ম দিয়ে ফল দেখানো হবে।', photoLocal: 'ছবিটি এই ডিভাইসেই থাকবে; শুধু স্থানীয় ফাইলের নাম ও রঙের নিয়ম ব্যবহার হবে।',
    diagnosisResults: 'সেকশন ১ · রোগের তথ্য ও সংক্রমণের তীব্রতা', sectionTwo: 'সেকশন ২ · প্রতিকার, হিসাব করা পরিমাণ, প্রতিরোধ ও প্রয়োগ', sectionThree: 'সেকশন ৩ · কীটনাশক পরিমাপক ও সরাসরি অর্ডার',
    selectSection: 'ফসলের রোগ নির্ণয়ের তথ্য দেখতে একটি সেকশন বাছুন।', noDiagnosis: 'এখনও রোগ নির্ণয়ের ফল নেই। ফসলের ছবি দিন বা নমুনা বাছুন, তারপর রোগ নির্ণয় চালান।',
    generateAmount: 'চিকিৎসার তথ্য দেখুন', amountUpdated: 'যাচাইকৃত পণ্যের লেবেল-দর পাওয়া না যাওয়ায় চিকিৎসার পরিমাণ হিসাব করা হয় না।',
    pesticide: 'প্রস্তাবিত কীটনাশক', selectPesticide: 'প্রস্তাবিত কীটনাশক নির্বাচন করুন', noPesticides: 'এই রোগ নির্ণয়ের জন্য কোনো কীটনাশক তালিকাভুক্ত নেই।',
    cropLabel: 'ফসল', diseaseLabel: 'শনাক্ত রোগ', severityLabel: 'সংক্রমণের তীব্রতা', formulationLabel: 'সক্রিয় উপাদান / ফর্মুলেশন', categoryLabel: 'পণ্যের ধরন',
    dosageLabel: 'বিদ্যমান উদাহরণ মাত্রা', demoPackages: 'বাজারের ডেমো প্যাক ও দাম', noExactProduct: 'এই চিকিৎসা-আইডির সঙ্গে মেলা নির্দিষ্ট বাজার পণ্য নেই। বিকল্প পণ্য দেখানো হবে না।',
    ambiguousProduct: 'একাধিক পণ্যে এই চিকিৎসা-আইডি আছে। স্বয়ংক্রিয়ভাবে পণ্য বাছা যাচ্ছে না; বিকল্প দেখানো হবে না।',
    doseMissingNotice: 'এই কীটনাশকের জন্য জমির পরিমাণভিত্তিক যাচাইকৃত মাত্রা সংরক্ষিত নেই। নির্দিষ্ট পণ্যের লেবেল থেকে মাত্রা লিখুন; উপরের উদাহরণ মাত্রা ব্যবহার করা হবে না।',
    manualDoseTitle: 'পণ্যের লেবেল থেকে মাত্রা লিখুন', manualDoseValue: 'মাত্রার পরিমাণ', doseUnitLabel: 'মাত্রার একক', doseBasisLabel: 'যে জমির এককের জন্য মাত্রা',
    doseUnitMl: 'মিলিলিটার (ml)', doseUnitL: 'লিটার (l)', doseUnitG: 'গ্রাম (g)', doseUnitKg: 'কিলোগ্রাম (kg)',
    manualDoseNotice: 'লেবেল থেকে ব্যবহারকারীর দেওয়া তথ্য; স্বাধীনভাবে যাচাই করা হয়নি।',
    verifiedDoseSource: 'স্থানীয়ভাবে সংরক্ষিত যাচাইকৃত পণ্যের লেবেল মাত্রা', manualDoseSource: 'ব্যবহারকারীর দেওয়া (স্বাধীনভাবে যাচাই করা হয়নি)',
    calculationResultTitle: 'প্রয়োজনীয় কীটনাশকের পরিমাণ', resultAmount: 'মোট প্রয়োজনীয় পরিমাণ', resultLand: 'মোট জমির পরিমাণ', resultDose: 'ব্যবহৃত মাত্রা',
    packageEstimate: 'বাজারের প্যাকের আনুমানিক হিসাব', packageEstimateUnavailable: 'মিলযুক্ত প্যাক-একক পাওয়া যায়নি; লেবেল দেখে নিজে প্যাক নির্বাচন করুন।',
    invalidLand: 'নির্বাচিত এককে শূন্যের বেশি এবং ১,০০০-এর মধ্যে জমির পরিমাণ লিখুন।',
    missingDose: 'পণ্যের লেবেলে থাকা মাত্রার পরিমাণ লিখুন।',
    invalidDose: 'মাত্রা শূন্যের বেশি একটি বৈধ সংখ্যা হতে হবে।',
    invalidCalculation: 'এই মানগুলো ক্যালকুলেটরের সংখ্যাসীমার বাইরে। জমির পরিমাণ ও মাত্রা যাচাই করুন।',
    calculateAmount: 'প্রয়োজনীয় পরিমাণ হিসাব করুন', orderQuantity: 'এই পরিমাণ সরাসরি অর্ডার করুন',
    marketplaceOrderNotice: 'আগে বৈধ পরিমাণ হিসাব করুন। নির্দিষ্ট পণ্য, প্রয়োগের পরিমাণ ও মিলে যাওয়া প্যাকের হিসাব পণ্যের বিবরণে যাবে; প্যাকের দাম ডেমো তথ্য।',
    fieldDemo: 'স্থানীয় নিয়মভিত্তিক ডেমো · পরীক্ষাগার বা AI নির্ণয় নয়',
    identification: 'রোগ শনাক্তকরণ', pathogen: 'রোগজীবাণুর ধরন', confidence: 'ডেমো মিলের স্কোর',
    intensity: 'সংক্রমণের তীব্রতা', mild: 'কম / মৃদু', moderate: 'মাঝারি', severe: 'উচ্চ / তীব্র',
    infectedFoliage: 'আক্রান্ত পাতার আনুমানিক অংশ', visualEstimate: 'ছবির রঙভিত্তিক মোটামুটি অনুমান; মাপা ক্ষেত্রফল নয়।',
    urgency: 'জরুরিতা', symptoms: 'দেখা লক্ষণ', triggers: 'কারণ ও পরিবেশগত প্রভাব',
    prevention: 'ফসলহানি ঝুঁকি ও প্রতিরোধ', cure: 'প্রতিকার, মাত্রা ও প্রয়োগ', options: 'প্রস্তাবিত ব্যবস্থাপনা',
    totalWater: 'আনুমানিক স্প্রের পানির পরিমাণ', perLitre: 'উদাহরণ মিশ্রণের মাত্রা', totalAmount: 'এই জমির জন্য হিসাব করা পরিমাণ',
    maximum: 'হিসাব করা উদাহরণ সর্বোচ্চ', phi: 'ফসল তোলার আগে বিরতি (PHI)', noPhi: 'সাধারণ PHI নেই — নির্দিষ্ট পণ্যের লেবেল মানুন।',
    steps: 'প্রয়োগের নির্দেশনা', mix: '১. মিশ্রণ', timing: '২. স্প্রের উপযুক্ত সময়', coverage: '৩. পাতায় প্রয়োগ',
    repeat: '৪. পুনঃপ্রয়োগের বিরতি', ppe: '৫. সুরক্ষা সরঞ্জাম ও পুনঃপ্রবেশ', harvest: '৬. ফসল তোলার অপেক্ষা',
    alternative: 'বিকল্প কীটনাশক / ব্যবস্থাপনা', save: 'রোগ নির্ণয়ের প্রতিবেদন সংরক্ষণ', saved: 'সাম্প্রতিক স্ক্যানে সংরক্ষিত',
    recent: 'সাম্প্রতিক ফসল স্বাস্থ্য স্ক্যান', noHistory: 'এখনও কোনো রোগ নির্ণয় সংরক্ষণ করা হয়নি। ডেমো চালিয়ে প্রতিবেদন সংরক্ষণ করুন।',
    restore: 'প্রতিবেদন খুলুন', profile: 'এই প্রোফাইলের জন্য এই ডিভাইসে সংরক্ষিত', delete: 'ইতিহাস মুছুন',
    disclaimer: 'নিরাপত্তা নোট: এই প্রোটোটাইপে উদাহরণভিত্তিক নিয়ম ও মাত্রা আছে; এটি যাচাইকৃত রোগ নির্ণয় বা বাংলাদেশের নিবন্ধিত পণ্যের লেবেল ডেটাবেস নয়। এই সংখ্যা দেখে মিশ্রণ বা স্প্রে করবেন না। নির্দিষ্ট স্থানীয় লেবেলে ফসল ও রোগ উল্লেখ থাকলেই পণ্য ব্যবহার করুন; মাত্রা, সর্বোচ্চ প্রয়োগ, PPE, পুনঃপ্রবেশ ও PHI মানুন। রোগ ও চিকিৎসা স্থানীয় কৃষি সম্প্রসারণ কর্মকর্তার সঙ্গে নিশ্চিত করুন।',
    capNote: 'শুধু উদাহরণ হিসাবের সীমা — যাচাইকৃত নিরাপদ বা নিবন্ধিত সর্বোচ্চ মাত্রা নয়। প্রকৃত প্যাকেটের লেবেলই চূড়ান্ত।',
    noSpray: 'এই ব্যবস্থাপনার জন্য কোনো কীটনাশক বা স্প্রে মাত্রা দেওয়া হয়নি।',
    noChemicalCure: 'এই অবস্থার জন্য নিরাময়কারী কীটনাশক সুপারিশ করা হয় না।',
    historyError: 'এই ব্রাউজারে ইতিহাস সংরক্ষণ করা যায়নি। স্টোরেজ পরীক্ষা করে আবার চেষ্টা করুন।',
    imageError: 'ছবি স্থানীয়ভাবে বিশ্লেষণ করা যায়নি। নির্বাচিত ফসল ও ফাইলের নামের নিয়ম ব্যবহার করা হয়েছে।',
    matcher: 'স্থানীয় ফাইলের নাম ও রঙের নমুনাভিত্তিক অনুমান', filenameOnly: 'শুধু স্থানীয় ফাইলের নামের নিয়ম', confidenceNote: 'এই স্কোর উদাহরণ; মডেলের নিশ্চয়তা নয়।',
    dosageTitle: 'নিরাপদ মাত্রা পরিকল্পনা ক্যালকুলেটর', dosageSub: 'উদাহরণ মিশ্রণের মাত্রা দিয়ে জমির হিসাব; আগে নির্দিষ্ট পণ্যের লেবেল যাচাই করুন।',
    chooseTreatment: 'ব্যবস্থাপনা বাছুন', productType: 'ব্যবস্থাপনার ধরন', organism: 'সম্ভাব্য রোগজীবাণু',
    fieldTotal: 'হিসাবে ব্যবহৃত জমি', selectedFor: 'নির্বাচিত ব্যবস্থা', noImageDetected: 'ছবি আপলোড হয়নি; নির্বাচিত নমুনা নিয়ম দেখানো হচ্ছে।',
    openHistory: 'সাম্প্রতিক স্ক্যান', visualGuide: 'পাতার কাছের, আলোযুক্ত ছবি দিন; বিভিন্ন রোগের লক্ষণ একরকম হতে পারে।',
    removeHistoryConfirm: 'ডিভাইসে সংরক্ষিত সব ফসল স্বাস্থ্য স্ক্যান মুছবেন?', cancel: 'বাতিল', confirmClear: 'ইতিহাস মুছুন', autoMode: 'ছবি থেকে স্বয়ংক্রিয় শনাক্ত',
    viewDisease: 'রোগের বিস্তারিত দেখুন', viewTreatment: 'প্রতিকার ও প্রতিরোধ দেখুন',
    imageObservations: 'ছবির স্থানীয় পর্যবেক্ষণ', noImageResult: 'এই ফলাফলের জন্য কোনো ফসলের ছবি বিশ্লেষণ করা হয়নি।',
    imagePixels: (brown: number, yellow: number, dark: number) => `রঙের পিক্সেল-অনুমান (রোগের পরিমাপ নয়): বাদামি ${brown}%, হলুদ ${yellow}%, গাঢ় ${dark}%.`,
    imageLoaded: 'স্থানীয় ডেমোতে ব্যবহৃত আপলোড করা ছবি',
    diseaseImpact: 'ফসলের সম্ভাব্য প্রভাব', diseaseImpactText: 'রোগের লক্ষণে সুস্থ পাতার পরিমাণ ও গাছের বৃদ্ধি কমতে পারে। প্রকৃত প্রভাব ফসলের পর্যায় ও জমির অবস্থার ওপর নির্ভরশীল; এই স্থানীয় ডেমো ফলনহানি মাপে না।',
    amountUnavailable: 'যাচাইকৃত চিকিৎসার পরিমাণ নেই',
    amountUnavailableText: 'বিদ্যমান চিকিৎসা তথ্যে শুধু উদাহরণ মাত্রা আছে। কোনো পণ্যের পরিমাণ হিসাব বা দেখানো হচ্ছে না। স্থানীয়ভাবে নিবন্ধিত পণ্যের লেবেল দেখুন এবং কৃষি সম্প্রসারণ কর্মকর্তার সঙ্গে নিশ্চিত করুন।',
  },
} as const;

function unitLabel(lang: Language, unit: AreaUnit): string {
  const labels = copy[lang];
  if (unit === 'decimal') return labels.decimal;
  if (unit === 'katha') return labels.katha;
  if (unit === 'acre') return labels.acre;
  if (unit === 'hectare') return labels.hectare;
  return labels.bigha;
}

function formatCalculatorNumber(value: number, lang: Language): string {
  return new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-US', { maximumFractionDigits: 8 }).format(value);
}

function toDecimals(area: number, unit: AreaUnit): number {
  return areaInDecimals(area, unit);
}

function fromDecimals(area: number, unit: AreaUnit): number {
  return area / areaInDecimals(1, unit);
}

function AffectedLandFields({ labels, land, onLandChange, areaUnit, onAreaUnitChange, rawValue, onRawChange, errorMessage }: {
  labels: AreaFieldLabels;
  land: number;
  onLandChange: (value: number) => void;
  areaUnit: AreaUnit;
  onAreaUnitChange: (unit: AreaUnit) => void;
  rawValue?: string;
  onRawChange?: (value: string) => void;
  errorMessage?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold text-slate-700">{labels.area}</span>
      <div className="flex gap-2">
        <input
          type="number"
          min="0.000001"
          max="1000"
          step="0.000001"
          value={rawValue ?? land}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={errorMessage ? 'calculator-land-error' : undefined}
          onChange={(event) => {
            if (onRawChange) onRawChange(event.target.value);
            else onLandChange(Math.max(0.000001, Math.min(1000, Number(event.target.value) || 0.000001)));
          }}
          className={`min-w-0 flex-1 rounded-xl border bg-white px-3 py-2.5 text-sm font-extrabold text-emerald-900 outline-none focus:border-emerald-500 ${errorMessage ? 'border-rose-400' : 'border-slate-200'}`}
        />
        <select
          aria-label={labels.unit}
          value={areaUnit}
          onChange={(event) => onAreaUnitChange(event.target.value as AreaUnit)}
          className="w-40 rounded-xl border border-slate-200 bg-white px-2 py-2.5 text-xs font-bold text-slate-700 outline-none focus:border-emerald-500"
        >
          <option value="decimal">{labels.decimal}</option>
          <option value="katha">{labels.katha}</option>
          <option value="bigha">{labels.bigha}</option>
          <option value="acre">{labels.acre}</option>
          <option value="hectare">{labels.hectare}</option>
        </select>
      </div>
      {errorMessage && <span id="calculator-land-error" className="mt-1.5 block text-xs text-rose-700">{errorMessage}</span>}
      <span className="mt-1.5 block text-[10px] text-slate-400">{labels.conversion}</span>
    </label>
  );
}

function normalizeCropName(value: string): string {
  return value.normalize('NFKC').trim().toLocaleLowerCase().replace(/\s+/g, ' ');
}

function resolveCropName(value: string): CropType | null {
  const normalized = normalizeCropName(value);
  if (!normalized) return null;
  const crop = cropTypes.find(({ id, label }) => id !== 'auto' && [
    id,
    label.en,
    ...label.en.split(/[\/,|]/),
    label.bn,
  ].some((name) => normalizeCropName(name) === normalized));
  return crop && crop.id !== 'auto' ? crop.id : null;
}

function SectionTab({ active, icon, label, tabId, onClick }: { active: boolean; icon: ReactNode; label: string; tabId: string; onClick: () => void }) {
  return <button
    type="button"
    id={tabId}
    role="tab"
    aria-selected={active}
    aria-controls="diagnosis-results-panel"
    onClick={onClick}
    className={`flex min-h-14 w-full min-w-0 items-center gap-3 rounded-2xl border px-3 py-3 text-left text-xs font-extrabold leading-5 shadow-sm transition duration-200 sm:px-4 ${active ? 'border-emerald-800 bg-emerald-800 text-white shadow-emerald-900/15' : 'border-emerald-100 bg-white text-emerald-950 hover:border-emerald-300 hover:bg-emerald-50'}`}
  >
    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${active ? 'bg-white/15 text-white' : 'bg-emerald-50 text-emerald-800'}`}>{icon}</span>
    <span className="min-w-0 break-words">{label}</span>
  </button>;
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return <div className="min-w-0">
    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{label}</p>
    <p className="mt-1 break-words text-xs font-extrabold leading-5 text-slate-900">{value}</p>
  </div>;
}

function NoDiagnosisResult({ message }: { message: string }) {
  return <Card className="flex min-h-36 items-center gap-3 border-dashed border-slate-200 bg-white p-5 text-sm leading-6 text-slate-600">
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-800"><Info size={18} /></span>
    <p>{message}</p>
  </Card>;
}

async function analyzeImageTone(file: File): Promise<ColorTone> {
  const imageUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('Image decode failed'));
      image.src = imageUrl;
    });
    const canvas = document.createElement('canvas');
    const size = 64;
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('Canvas analysis is unavailable');
    context.drawImage(image, 0, 0, size, size);
    const pixels = context.getImageData(0, 0, size, size).data;
    let visible = 0;
    let brown = 0;
    let yellow = 0;
    let dark = 0;
    for (let index = 0; index < pixels.length; index += 4) {
      const red = pixels[index];
      const green = pixels[index + 1];
      const blue = pixels[index + 2];
      const alpha = pixels[index + 3];
      if (alpha < 100) continue;
      visible += 1;
      if (red > green * 1.12 && green > blue * 1.05 && red > 55) brown += 1;
      if (red > 100 && green > 80 && red > green * 0.94 && green > blue * 1.15) yellow += 1;
      if ((red + green + blue) / 3 < 65) dark += 1;
    }
    if (!visible) throw new Error('No visible pixels in image');
    return { brown: brown / visible, yellow: yellow / visible, dark: dark / visible };
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

function chooseDisease(current: DiagnosisKey, crop: CropType | 'auto', filename: string | null, tone: ColorTone | null): DiagnosisKey {
  if (filename) {
    const named = diagnosisFromImageName(filename, crop);
    if (named) return named;
  }
  const selectedCrop = crop === 'auto' ? getDisease(current).crop : crop;
  if (tone) {
    if (selectedCrop === 'rice') return tone.brown > 0.1 ? 'rice-brown-spot' : 'rice';
    if (selectedCrop === 'tomato') return tone.yellow > 0.15 && tone.brown < 0.09 ? 'tomato-leaf-curl' : 'tomato-early-blight';
  }
  const candidate = getDisease(current);
  return candidate.crop === selectedCrop ? current : ({
    rice: 'rice',
    potato: 'potato',
    tomato: 'tomato-early-blight',
    chili: 'chili-anthracnose',
    wheat: 'wheat-leaf-rust',
    mango: 'mango-anthracnose',
  } as const)[selectedCrop];
}

export default function DoctorPage({
  lang, diagnosis, onDiagnosis, land, onLandChange, filename, imageFile, onFile, profileId, audioPlaying, onAudio, onOrderPesticide, onToast,
}: Props) {
  const labels = copy[lang];
  const historyStorageKey = `${HISTORY_STORAGE_KEY}:${profileId || 'guest'}`;
  const [cropType, setCropType] = useState<CropType | 'auto'>('auto');
  const [cropName, setCropName] = useState('');
  const [selectedDiseaseId, setSelectedDiseaseId] = useState<DiagnosisKey | null>(null);
  const [areaUnit, setAreaUnit] = useState<AreaUnit>('bigha');
  const [calculatorLandInput, setCalculatorLandInput] = useState(String(land));
  const [manualDoseInput, setManualDoseInput] = useState('');
  const [manualDoseUnit, setManualDoseUnit] = useState<PesticideAmountUnit>('ml');
  const [manualDoseBasis, setManualDoseBasis] = useState<AreaUnit>('decimal');
  const [calculationRequested, setCalculationRequested] = useState(false);
  const [resultId, setResultId] = useState<DiagnosisKey | null>(null);
  const [selectedTreatmentId, setSelectedTreatmentId] = useState('');
  const [tone, setTone] = useState<ColorTone | null>(null);
  const [resultMetrics, setResultMetrics] = useState<{ confidence: number; severity: number; foliage: number } | null>(null);
  const [scanning, setScanning] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [historyLoad] = useState(() => readDiagnosisHistory(historyStorageKey));
  const [historyError, setHistoryError] = useState(historyLoad.failed);
  const [savedNotice, setSavedNotice] = useState(false);
  const [history, setHistory] = useState<DiagnosisHistoryEntry[]>(historyLoad.entries);
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const [activeSection, setActiveSection] = useState<ResultSection | null>(null);
  const [calculatorTreatmentId, setCalculatorTreatmentId] = useState('');
  const [consultationOpen, setConsultationOpen] = useState(false);
  const [consultationContext, setConsultationContext] = useState<ConsultationContext | null>(null);
  const [isPageScrolled, setIsPageScrolled] = useState(false);
  const scrolledRef = useRef(false);
  const doseAdviceRef = useRef<HTMLDivElement>(null);
  const previousDiagnosis = useRef(diagnosis);
  const matchedCropType = useMemo(() => resolveCropName(cropName), [cropName]);
  const matchingDiseases = useMemo(
    () => matchedCropType ? diseaseKnowledge.filter((disease) => disease.crop === matchedCropType) : [],
    [matchedCropType],
  );
  const previewUrl = useMemo(() => imageFile ? URL.createObjectURL(imageFile) : null, [imageFile]);
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);
  useEffect(() => setCalculatorLandInput(String(land)), [land]);
  useEffect(() => {
    let frame = 0;
    const updateScrollState = () => {
      frame = 0;
      const scrollY = window.scrollY;
      if (!scrolledRef.current && scrollY > 180) {
        scrolledRef.current = true;
        setIsPageScrolled(true);
      } else if (scrolledRef.current && scrollY < 120) {
        scrolledRef.current = false;
        setIsPageScrolled(false);
      }
    };
    const handleScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(updateScrollState);
    };
    updateScrollState();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);
  const result = resultId ? getDisease(resultId) : null;
  const selectedTreatment = result?.treatments.find((treatment) => treatment.id === selectedTreatmentId) ?? result?.treatments[0] ?? null;
  const resultSeverity = resultMetrics?.severity ?? result?.severity ?? 0;
  const resultFoliage = resultMetrics?.foliage ?? result?.foliage ?? 0;
  const resultConfidence = resultMetrics?.confidence ?? (result ? Math.min(result.confidence, 78) : 0);
  const severityLabel = result
    ? resultSeverity < 34 ? labels.mild : resultSeverity < 66 ? labels.moderate : labels.severe
    : '';
  const severityTone = result
    ? resultSeverity < 34 ? 'bg-emerald-500' : resultSeverity < 66 ? 'bg-amber-500' : 'bg-rose-500'
    : 'bg-slate-300';
  const matchingScore = resultConfidence;
  const affectedFoliage = resultFoliage;
  const treatmentOptions = result?.treatments ?? [];
  const pesticideOptions = treatmentOptions.filter((treatment) => treatment.unit !== 'none');
  const selectedPesticide = pesticideOptions.find((treatment) => treatment.id === calculatorTreatmentId) ?? pesticideOptions[0] ?? null;
  const selectedPesticideProducts = selectedPesticide
    ? agriculturalProducts.filter((product) => product.category === 'pesticides' && product.treatmentIds?.includes(selectedPesticide.id))
    : [];
  const exactPesticideProduct = selectedPesticideProducts.length === 1 ? selectedPesticideProducts[0] : null;
  const calculation = useMemo(() => {
    if (!calculationRequested) return null;
    if (!selectedPesticide) return { ok: false as const, error: 'invalid-result' as const };

    const landArea = calculatorLandInput.trim() ? Number(calculatorLandInput) : Number.NaN;
    if (!Number.isFinite(landArea) || landArea <= 0 || landArea > 1000) {
      return { ok: false as const, error: 'invalid-land' as const };
    }

    const verifiedDose = selectedPesticide.verifiedDosePerArea;
    if (!verifiedDose && !manualDoseInput.trim()) return { ok: false as const, error: 'missing-dose' as const };
    const dose = verifiedDose ?? { value: Number(manualDoseInput), unit: manualDoseUnit, basis: manualDoseBasis };
    const result = calculatePesticideAmount({ landArea, landUnit: areaUnit, dose });
    if (!result.ok) return result;

    return {
      ok: true as const,
      amount: result.amount,
      dose,
      source: verifiedDose ? 'verified-label' as const : 'user-provided' as const,
      landArea,
      landUnit: areaUnit,
      packageEstimate: exactPesticideProduct ? calculatePurchasePackage(exactPesticideProduct.variants, result.amount, dose.unit) : null,
    };
  }, [areaUnit, calculatorLandInput, calculationRequested, exactPesticideProduct, manualDoseBasis, manualDoseInput, manualDoseUnit, selectedPesticide]);
  const decimalArea = toDecimals(land, areaUnit);
  const landText = `${land.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', { maximumFractionDigits: 4 })} ${unitLabel(lang, areaUnit)}`;

  useEffect(() => {
    const currentResult = resultId ? getDisease(resultId) : null;
    const preferred = currentResult?.treatments.find((treatment) => treatment.id === selectedTreatmentId && treatment.unit !== 'none');
    const firstPesticide = currentResult?.treatments.find((treatment) => treatment.unit !== 'none');
    setCalculatorTreatmentId(preferred?.id ?? firstPesticide?.id ?? '');
    setManualDoseInput('');
    setManualDoseUnit('ml');
    setManualDoseBasis('decimal');
    setCalculationRequested(false);
  }, [resultId, selectedTreatmentId]);

  useEffect(() => {
    const loaded = readDiagnosisHistory(historyStorageKey);
    setHistory(loaded.entries);
    setHistoryError(loaded.failed);
  }, [historyStorageKey]);

  useEffect(() => {
    if (previousDiagnosis.current === diagnosis) return;
    previousDiagnosis.current = diagnosis;
    if (!resultId || resultId === diagnosis) return;
    const updatedDisease = getDisease(diagnosis);
    setResultId(diagnosis);
    setSelectedTreatmentId(updatedDisease.treatments[0]?.id ?? '');
    setTone(null);
    setResultMetrics({ confidence: Math.min(updatedDisease.confidence, 78), severity: updatedDisease.severity, foliage: updatedDisease.foliage });
  }, [diagnosis, resultId]);

  const handleSample = (next: DiagnosisKey) => {
    const disease = getDisease(next);
    onDiagnosis(next);
    setSelectedDiseaseId(next);
    setResultId(next);
    setCropType(disease.crop);
    const cropOption = cropTypes.find((option) => option.id === disease.crop);
    if (cropOption) setCropName(localize(cropOption.label, lang));
    setSelectedTreatmentId(disease.treatments[0]?.id ?? '');
    setTone(null);
    setResultMetrics({ confidence: Math.min(disease.confidence, 78), severity: disease.severity, foliage: disease.foliage });
    setImageError(false);
  };

  const handleCropNameChange = (nextName: string) => {
    const nextCrop = resolveCropName(nextName);
    setCropName(nextName);
    setCropType(nextCrop ?? 'auto');

    if (!nextCrop || (selectedDiseaseId && getDisease(selectedDiseaseId).crop !== nextCrop)) {
      setSelectedDiseaseId(null);
    }
    if (!nextCrop || (resultId && getDisease(resultId).crop !== nextCrop)) {
      setResultId(null);
      setSelectedTreatmentId('');
      setTone(null);
      setResultMetrics(null);
      setSavedNotice(false);
    }
    setImageError(false);
  };

  const handleAreaUnitChange = (next: AreaUnit) => {
    onLandChange(Math.max(0.000001, fromDecimals(decimalArea, next)));
    setAreaUnit(next);
  };

  const handleCalculatorLandInput = (value: string) => {
    setCalculatorLandInput(value);
    const parsed = Number(value);
    if (value.trim() && Number.isFinite(parsed) && parsed > 0 && parsed <= 1000) onLandChange(parsed);
  };

  const handleCalculatorAreaUnitChange = (next: AreaUnit) => {
    const parsed = Number(calculatorLandInput);
    if (!calculatorLandInput.trim() || !Number.isFinite(parsed) || parsed <= 0 || parsed > 1000) return;
    const converted = fromDecimals(toDecimals(parsed, areaUnit), next);
    if (!Number.isFinite(converted) || converted <= 0) return;
    setAreaUnit(next);
    setCalculatorLandInput(String(converted));
    onLandChange(converted);
  };

  const runDiagnosis = async () => {
    if (!matchedCropType || matchingDiseases.length === 0 || (!selectedDiseaseId && !imageFile)) return;
    setScanning(true);
    setImageError(false);
    setSavedNotice(false);
    let nextTone: ColorTone | null = null;
    if (imageFile) {
      try {
        nextTone = await analyzeImageTone(imageFile);
      } catch {
        setImageError(true);
      }
    }
    await new Promise((resolve) => window.setTimeout(resolve, 750));
    const nextDisease = chooseDisease(diagnosis, cropType, filename, nextTone);
    const disease = getDisease(nextDisease);
    onDiagnosis(nextDisease);
    setSelectedDiseaseId(nextDisease);
    setResultId(nextDisease);
    setCropType(disease.crop);
    const cropOption = cropTypes.find((option) => option.id === disease.crop);
    if (cropOption) setCropName(localize(cropOption.label, lang));
    setSelectedTreatmentId(disease.treatments[0]?.id ?? '');
    setTone(nextTone);
    const foliage = nextTone ? Math.max(5, Math.min(70, Math.round((nextTone.brown + nextTone.dark) * 100))) : disease.foliage;
    const severity = nextTone ? Math.max(10, Math.min(90, Math.round(15 + nextTone.brown * 100 + nextTone.dark * 80))) : disease.severity;
    setResultMetrics({ confidence: nextTone ? Math.min(disease.confidence, 88) : Math.min(disease.confidence, 78), severity, foliage });
    setScanning(false);
  };

  const saveReport = () => {
    if (!result) return;
    const entry: DiagnosisHistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      diseaseId: result.id,
      area: land,
      unit: areaUnit,
      filename,
      createdAt: new Date().toISOString(),
      treatmentId: selectedTreatment?.id,
      confidence: resultConfidence,
      severity: resultSeverity,
      foliage: resultFoliage,
    };
    const nextHistory = [entry, ...history].slice(0, 20);
    try {
      writeDiagnosisHistory(nextHistory, historyStorageKey);
      setHistory(nextHistory);
      setHistoryError(false);
      setSavedNotice(true);
    } catch {
      setHistoryError(true);
      setSavedNotice(false);
    }
  };

  const openReport = (entry: DiagnosisHistoryEntry) => {
    const disease = getDisease(entry.diseaseId);
    onDiagnosis(entry.diseaseId);
    setSelectedDiseaseId(entry.diseaseId);
    setResultId(entry.diseaseId);
    setCropType(disease.crop);
    const cropOption = cropTypes.find((option) => option.id === disease.crop);
    if (cropOption) setCropName(localize(cropOption.label, lang));
    setSelectedTreatmentId(disease.treatments.find((treatment) => treatment.id === entry.treatmentId)?.id ?? disease.treatments[0]?.id ?? '');
    onLandChange(entry.area);
    setAreaUnit(entry.unit);
    setTone(null);
    setResultMetrics({
      confidence: entry.confidence ?? Math.min(disease.confidence, 78),
      severity: entry.severity ?? disease.severity,
      foliage: entry.foliage ?? disease.foliage,
    });
    setImageError(false);
    setSavedNotice(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearHistory = () => {
    try {
      localStorage.removeItem(historyStorageKey);
      setHistory([]);
      setHistoryError(false);
      setConfirmClearHistory(false);
    } catch {
      setHistoryError(true);
    }
  };

  const formattedDate = (date: string) => new Date(date).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-BD', { dateStyle: 'medium', timeStyle: 'short' });
  const imageObservations = tone
    ? labels.imagePixels(Math.round(tone.brown * 100), Math.round(tone.yellow * 100), Math.round(tone.dark * 100))
    : labels.noImageResult;
  const selectSection = (section: ResultSection) => {
    setActiveSection(section);
    setConfirmClearHistory(false);
  };
  const orderSelectedPesticide = () => {
    if (!result || !selectedPesticide || !exactPesticideProduct || !calculation?.ok) return;
    onOrderPesticide({
      diseaseId: result.id,
      diseaseName: localize(result.diseaseName, lang),
      cropName: localize(result.cropName, lang),
      treatmentId: selectedPesticide.id,
      treatmentName: selectedPesticide.name,
      activeIngredient: selectedPesticide.activeIngredient,
      productId: exactPesticideProduct.id,
      applicationAmount: { value: calculation.amount, unit: calculation.dose.unit },
      landArea: calculation.landArea,
      landUnit: calculation.landUnit,
      dosageUsed: calculation.dose,
      dosageSource: calculation.source,
      packageVariantId: calculation.packageEstimate?.variantId,
      packageQuantity: calculation.packageEstimate?.packageQuantity,
    });
  };
  const openConsultation = () => {
    setConsultationContext(result ? {
      cropId: result.crop,
      cropName: localize(result.cropName, lang),
      diseaseName: localize(result.diseaseName, lang),
      intensity: `${resultSeverity}% · ${severityLabel}`,
      imageUrl: previewUrl,
      imageAlt: filename || labels.imageLoaded,
    } : null);
    setConsultationOpen(true);
  };

  return <div className="space-y-6 animate-float-in">
    <SectionTitle
      eyebrow="BANGLA FIELD ASSISTANT"
      title={t(lang, 'cropDoctorTitle')}
      subtitle={t(lang, 'cropDoctorSub')}
      action={<SmallTag tone="amber"><Sparkles size={12} /> {labels.scanLabel}</SmallTag>}
    />

    <div className="grid items-start gap-4 md:grid-cols-[minmax(0,2fr)_1px_minmax(0,3fr)] md:gap-0">
      <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-soft sm:p-5 md:mr-5">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><Leaf size={20} /></span>
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-emerald-700">{labels.photoMethod}</p>
              <h3 className="mt-1 font-extrabold text-slate-900">{labels.photoTitle}</h3>
              <p className="mt-1 text-xs leading-5 text-slate-500">{labels.photoDescription}</p>
            </div>
          </div>
          <SmallTag tone="slate">Local-only</SmallTag>
        </div>
        <LeafDropzone lang={lang} file={imageFile} onFile={onFile} />
        <section aria-label={labels.area} className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
          <AffectedLandFields
            labels={labels}
            land={land}
            onLandChange={onLandChange}
            areaUnit={areaUnit}
            onAreaUnitChange={handleAreaUnitChange}
          />
        </section>
      </section>

      <div role="separator" aria-orientation="vertical" className="hidden self-stretch bg-slate-200 md:block" />

      <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-soft sm:p-5 md:ml-5">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><Activity size={19} /></span>
          <div>
            <h3 className="font-extrabold text-slate-900">{labels.userInput}</h3>
            <p className="mt-1 text-xs leading-5 text-slate-500">{labels.inputDescription}</p>
          </div>
        </div>
        <label className="block">
          <span className="mb-1.5 block text-xs font-bold text-slate-700">{labels.cropName}</span>
          <span className="relative block">
            <Leaf size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-700" />
            <input
              type="text"
              list="crop-name-suggestions"
              value={cropName}
              onChange={(event) => handleCropNameChange(event.target.value)}
              placeholder={labels.cropNamePlaceholder}
              autoComplete="off"
              aria-describedby="crop-name-hint"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm font-semibold text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
            <datalist id="crop-name-suggestions">
              {cropTypes.filter((option) => option.id !== 'auto').flatMap((option) => [
                <option key={`${option.id}-bn`} value={option.label.bn} />,
                <option key={`${option.id}-en`} value={option.label.en} />,
              ])}
            </datalist>
          </span>
          <span id="crop-name-hint" className="mt-1.5 block text-[10px] text-slate-400">{labels.cropNameHint}</span>
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <AffectedLandFields
            labels={labels}
            land={land}
            onLandChange={onLandChange}
            areaUnit={areaUnit}
            onAreaUnitChange={handleAreaUnitChange}
          />
        </div>
        {cropName.trim() && (
          <div key={matchedCropType ?? 'unsupported-crop'} className="crop-disease-reveal">
            {matchingDiseases.length > 0 ? (
              <DiseaseSamplePicker
                lang={lang}
                title={labels.relatedDiseases}
                diseaseIds={matchingDiseases.map((disease) => disease.id)}
                selectedDiseaseId={selectedDiseaseId}
                onDiagnosis={handleSample}
              />
            ) : (
              <p role="status" className="rounded-xl border border-amber-100 bg-amber-50 px-3 py-2.5 text-xs leading-5 text-amber-900">{labels.unsupportedCrop}</p>
            )}
          </div>
        )}
        <div className="flex items-start gap-2 rounded-xl border border-sky-100 bg-sky-50/70 p-3 text-xs leading-5 text-sky-900"><Info size={15} className="mt-0.5 shrink-0" /><span>{imageFile ? labels.photoLocal : labels.noImage}</span></div>
        <div className="space-y-3 border-t border-slate-100 pt-4">
          <div className="flex items-center gap-2 text-[11px] leading-4 text-slate-500"><Activity size={15} className="shrink-0 text-emerald-700" /><span>{labels.matcher}</span></div>
          <PrimaryButton onClick={runDiagnosis} disabled={scanning || !matchedCropType || matchingDiseases.length === 0 || (!selectedDiseaseId && !imageFile)} className="w-full py-3">
            {scanning ? <><RotateCw size={15} className="animate-spin" />{labels.scanBusy}</> : <><Sparkles size={15} />{labels.diagnosisButton}</>}
          </PrimaryButton>
          {matchedCropType && !selectedDiseaseId && !imageFile && <p className="text-center text-[11px] text-slate-500">{lang === 'bn' ? 'রোগের নমুনা বাছুন অথবা ছবি দিন।' : 'Select a disease sample or upload a photo.'}</p>}
          <div className="consultant-launcher-slot">
            <button
              type="button"
              onClick={openConsultation}
              aria-label="কৃষি পরামর্শক"
              aria-hidden={isPageScrolled}
              tabIndex={isPageScrolled ? -1 : 0}
              title="কৃষি পরামর্শক"
              className={`consultant-ai-gradient consultant-launcher-square ${isPageScrolled ? 'is-hidden' : ''}`}
            >
              <Sparkles size={28} strokeWidth={1.8} className="consultant-ai-sparkle" />
              <span className="consultant-ai-tooltip">কৃষি পরামর্শক</span>
            </button>
          </div>
          {imageError && <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">{labels.imageError}</p>}
        </div>
      </section>
    </div>

    <div className="sticky top-40 z-30 -mx-4 bg-[#f8fafc]/95 px-4 py-3 backdrop-blur sm:top-28 sm:mx-0 sm:rounded-2xl sm:px-2">
      <div role="tablist" aria-label={lang === 'bn' ? 'রোগ নির্ণয়ের সেকশন' : 'Diagnosis sections'} className="grid w-full min-w-0 gap-2 sm:grid-cols-3">
        <SectionTab
          active={activeSection === 'disease'}
          icon={<Leaf size={18} />}
          label={labels.diagnosisResults}
          tabId="diagnosis-tab-disease"
          onClick={() => selectSection('disease')}
        />
        <SectionTab
          active={activeSection === 'treatment'}
          icon={<ShieldAlert size={18} />}
          label={labels.sectionTwo}
          tabId="diagnosis-tab-treatment"
          onClick={() => selectSection('treatment')}
        />
        <SectionTab
          active={activeSection === 'marketplace'}
          icon={<Calculator size={18} />}
          label={labels.sectionThree}
          tabId="diagnosis-tab-marketplace"
          onClick={() => selectSection('marketplace')}
        />
      </div>
    </div>

    {activeSection === null ? (
      <div id="diagnosis-results-panel" role="tabpanel" aria-label={labels.selectSection}>
        <Card className="flex min-h-36 items-center justify-center gap-3 border-emerald-100 bg-white p-6 text-center shadow-soft">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-emerald-800"><Info size={20} /></span>
          <p className="max-w-xl text-sm font-semibold leading-6 text-slate-600">{labels.selectSection}</p>
        </Card>
      </div>
    ) : (
      <section
        key={activeSection}
        id="diagnosis-results-panel"
        role="tabpanel"
        aria-labelledby={`diagnosis-tab-${activeSection}`}
        aria-live="polite"
        className="animate-float-in space-y-5"
      >
        {activeSection === 'disease' && (result ? <>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">{labels.diagnosisResults}</h3>
              <p className="mt-1 text-xs text-slate-500">{labels.fieldDemo}</p>
            </div>
            <div className="flex items-center gap-2">
              {savedNotice && <SmallTag tone="green"><CheckCircle2 size={12} />{labels.saved}</SmallTag>}
              <button type="button" onClick={saveReport} className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-extrabold text-emerald-800 hover:bg-emerald-50"><BookOpenCheck size={15} />{labels.save}</button>
            </div>
          </div>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><Leaf size={17} /></span><div><h3 className="font-extrabold text-slate-900">{labels.identification}</h3><p className="text-[11px] text-slate-400">{labels.fieldDemo}</p></div></div>
              <SmallTag tone="amber">{matchingScore}% {labels.confidence}</SmallTag>
            </div>
            <div className="space-y-5 p-5">
              {previewUrl ? <figure className="overflow-hidden rounded-2xl border border-slate-100 bg-slate-50">
                <img src={previewUrl} alt={filename || labels.imageLoaded} className="max-h-80 w-full object-contain" />
                <figcaption className="px-3 py-2 text-[10px] font-semibold text-slate-500">{filename || labels.imageLoaded}</figcaption>
              </figure> : <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">{labels.noImageResult}</p>}

              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[.14em] text-emerald-700">{localize(result.cropName, lang)}</p>
                  <h4 className={`mt-1 text-xl font-extrabold text-slate-900 ${lang === 'bn' ? 'font-bangla' : ''}`}>{localize(result.diseaseName, lang)}</h4>
                  <p className={`mt-0.5 text-xs font-semibold text-slate-500 ${lang === 'bn' ? '' : 'font-bangla'}`}>{localize(result.diseaseName, lang === 'bn' ? 'en' : 'bn')}</p>
                  <p className="mt-1 text-xs text-slate-400">{result.organism}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <SmallTag tone="blue">{labels.pathogen}: {localize(result.pathogen, lang)}</SmallTag>
                  <SmallTag tone={resultSeverity < 34 ? 'green' : 'amber'}><AlertTriangle size={11} />{severityLabel}</SmallTag>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4">
                <div className="mb-2 flex items-center justify-between gap-3 text-xs"><span className="font-bold text-slate-600">{labels.intensity}</span><strong className="text-slate-800">{resultSeverity}% · {severityLabel}</strong></div>
                <div role="progressbar" aria-label={labels.intensity} aria-valuemin={0} aria-valuemax={100} aria-valuenow={resultSeverity} className="h-2.5 overflow-hidden rounded-full bg-white"><div className={`h-full rounded-full transition-all ${severityTone}`} style={{ width: `${resultSeverity}%` }} /></div>
                <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs"><span className="text-slate-500">{labels.infectedFoliage}: <strong className="text-slate-800">{affectedFoliage}%</strong></span><SmallTag tone="amber"><Clock3 size={11} />{localize(result.urgency, lang)}</SmallTag></div>
                <p className="mt-2 text-[10px] leading-4 text-slate-400">{labels.visualEstimate}</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <InfoList title={labels.symptoms} items={result.symptoms.map((item) => localize(item, lang))} />
                <InfoList title={labels.triggers} items={result.triggers.map((item) => localize(item, lang))} />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-100 bg-white p-3">
                  <h5 className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700"><Eye size={14} className="text-emerald-700" />{labels.imageObservations}</h5>
                  <p className="mt-1.5 text-xs leading-5 text-slate-500">{imageObservations}</p>
                  <p className="mt-1 text-[10px] leading-4 text-slate-400">{labels.matcher} · {labels.confidenceNote}</p>
                </div>
                <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-3">
                  <h5 className="text-xs font-extrabold text-emerald-950">{labels.diseaseImpact}</h5>
                  <p className="mt-1.5 text-xs leading-5 text-emerald-950/75">{labels.diseaseImpactText}</p>
                </div>
              </div>
              <AudioButton lang={lang} playing={audioPlaying} onClick={onAudio} compact label={lang === 'bn' ? (audioPlaying ? 'পরামর্শ বন্ধ করুন' : 'বাংলায় পরামর্শ শুনুন') : (audioPlaying ? 'Stop advice' : 'Listen advice in Bangla')} />
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div><h3 className="font-extrabold text-slate-900">{labels.recent}</h3><p className="mt-1 text-[11px] text-slate-500">{labels.profile}</p></div>
              <div className="flex items-center gap-2"><SmallTag tone="slate">{history.length}</SmallTag>{history.length > 0 && <button type="button" onClick={() => setConfirmClearHistory(true)} className="rounded-lg px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50">{labels.delete}</button>}</div>
            </div>
            <div className="p-4 sm:p-5">
              {historyError && <p role="alert" className="mb-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{labels.historyError}</p>}
              {history.length === 0 ? <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-5 text-center text-sm text-slate-500">{labels.noHistory}</p> : <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {history.map((entry) => {
                  const disease = getDisease(entry.diseaseId);
                  return <div key={entry.id} className="rounded-2xl border border-slate-100 bg-white p-4">
                    <div className="flex items-start justify-between gap-2"><div><p className="text-sm font-extrabold text-slate-900">{localize(disease.diseaseName, lang)}</p><p className="mt-1 text-xs text-slate-500">{localize(disease.cropName, lang)} · {entry.area.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US', { maximumFractionDigits: 2 })} {unitLabel(lang, entry.unit)}</p></div><SmallTag tone={(entry.severity ?? disease.severity) >= 66 ? 'amber' : 'green'}>{entry.severity ?? disease.severity}%</SmallTag></div>
                    <p className="mt-2 truncate text-[10px] text-slate-400">{entry.filename || (lang === 'bn' ? 'নমুনা ডেমো' : 'Sample demo')} · {formattedDate(entry.createdAt)}</p>
                    <button type="button" onClick={() => openReport(entry)} className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-emerald-800 hover:text-emerald-950"><BookOpenCheck size={13} />{labels.restore}</button>
                  </div>;
                })}
              </div>}
            </div>
          </Card>
        </> : <NoDiagnosisResult message={labels.noDiagnosis} />)}

        {activeSection === 'treatment' && (result && selectedTreatment ? <>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><h3 className="text-lg font-extrabold text-slate-900">{labels.sectionTwo}</h3><p className="mt-1 text-xs text-slate-500">{labels.amountUpdated}</p></div>
            <PrimaryButton onClick={() => doseAdviceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="w-full sm:w-auto"><FlaskConical size={15} />{labels.generateAmount}</PrimaryButton>
          </div>
          <Card className="p-4 sm:p-5">
            <p className="mb-2 text-xs font-bold uppercase tracking-[.14em] text-slate-400">{labels.options}</p>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label={labels.chooseTreatment}>
              {treatmentOptions.map((treatment) => (
                <button key={treatment.id} type="button" role="tab" aria-selected={selectedTreatment.id === treatment.id} onClick={() => setSelectedTreatmentId(treatment.id)} className={`rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${selectedTreatment.id === treatment.id ? 'border-emerald-700 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-100' : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-200'}`}>
                  {treatment.name}
                </button>
              ))}
            </div>
          </Card>
          <div ref={doseAdviceRef} className="scroll-mt-32"><TreatmentAdvice lang={lang} disease={result} treatment={selectedTreatment} landText={landText} /></div>
          <Card className="p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-800"><ShieldAlert size={18} /></span><div><h3 className="text-sm font-extrabold text-amber-950">{lang === 'bn' ? 'কীটনাশক ব্যবহারের আগে নিরাপত্তা যাচাই করুন' : 'Verify safety before any pesticide use'}</h3><p className="mt-1 max-w-5xl text-xs leading-5 text-amber-950/80">{labels.disclaimer}</p></div></div>
              <SmallTag tone="amber"><AlertTriangle size={11} />{lang === 'bn' ? 'ডেমো মাত্রা' : 'Demo rates'}</SmallTag>
            </div>
          </Card>
        </> : <NoDiagnosisResult message={labels.noDiagnosis} />)}

        {activeSection === 'marketplace' && (result ? <div className="space-y-4">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">{labels.sectionThree}</h3>
            <p className="mt-1 text-xs text-slate-500">{lang === 'bn' ? 'বিদ্যমান রোগ নির্ণয়ের তথ্য ও আক্রান্ত জমির পরিমাণ ব্যবহার করা হচ্ছে।' : 'Uses the existing diagnosis and affected land area.'}</p>
          </div>
          <Card className="grid gap-3 border-emerald-100 bg-emerald-50/60 p-4 sm:grid-cols-3">
            <SummaryItem label={labels.cropLabel} value={localize(result.cropName, lang)} />
            <SummaryItem label={labels.diseaseLabel} value={localize(result.diseaseName, lang)} />
            <SummaryItem label={labels.severityLabel} value={`${resultSeverity}% · ${severityLabel}`} />
          </Card>

          {pesticideOptions.length === 0 ? <Card className="border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">{labels.noPesticides}</Card> : <>
            <Card className="space-y-4 p-4 sm:p-5">
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-slate-700">{labels.selectPesticide}</span>
                <select
                  value={selectedPesticide?.id ?? ''}
                  onChange={(event) => {
                    setCalculatorTreatmentId(event.target.value);
                    setManualDoseInput('');
                    setManualDoseUnit('ml');
                    setManualDoseBasis('decimal');
                    setCalculationRequested(true);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-bold text-slate-800 outline-none transition focus:border-emerald-500"
                >
                  {pesticideOptions.map((treatment) => <option key={treatment.id} value={treatment.id}>{treatment.name}</option>)}
                </select>
              </label>

              {selectedPesticide && <div className="space-y-3 rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <h4 className="text-sm font-extrabold text-slate-900">{selectedPesticide.name}</h4>
                <div className="grid gap-3 text-xs sm:grid-cols-2">
                  <SummaryItem label={labels.formulationLabel} value={selectedPesticide.activeIngredient} />
                  <SummaryItem label={labels.categoryLabel} value={exactPesticideProduct?.productType[lang] ?? localize(selectedPesticide.type, lang)} />
                  <SummaryItem
                    label={selectedPesticide.verifiedDosePerArea ? labels.verifiedDoseSource : labels.dosageLabel}
                    value={selectedPesticide.verifiedDosePerArea
                      ? `${formatCalculatorNumber(selectedPesticide.verifiedDosePerArea.value, lang)} ${selectedPesticide.verifiedDosePerArea.unit} / ${unitLabel(lang, selectedPesticide.verifiedDosePerArea.basis)}`
                      : `${formatCalculatorNumber(selectedPesticide.doseRecommended, lang)} ${selectedPesticide.unit} · ${lang === 'bn' ? 'উদাহরণ মাত্র, যাচাইকৃত নয়' : 'illustrative only, unverified'}`}
                  />
                </div>

                {selectedPesticide.verifiedDosePerArea ? <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-5 text-emerald-950">{labels.verifiedDoseSource}</p> : <div className="space-y-3 rounded-xl border border-sky-100 bg-sky-50 p-3">
                  <p className="text-xs leading-5 text-sky-950">{labels.doseMissingNotice}</p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-bold text-slate-700">{labels.manualDoseTitle}</span>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={manualDoseInput}
                        aria-invalid={Boolean(calculationRequested && calculation && !calculation.ok && (calculation.error === 'missing-dose' || calculation.error === 'invalid-dose'))}
                        onChange={(event) => setManualDoseInput(event.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-bold text-slate-800 outline-none focus:border-emerald-500"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-bold text-slate-700">{labels.doseUnitLabel}</span>
                      <select value={manualDoseUnit} onChange={(event) => setManualDoseUnit(event.target.value as PesticideAmountUnit)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-bold text-slate-800 outline-none focus:border-emerald-500">
                        <option value="ml">{labels.doseUnitMl}</option>
                        <option value="l">{labels.doseUnitL}</option>
                        <option value="g">{labels.doseUnitG}</option>
                        <option value="kg">{labels.doseUnitKg}</option>
                      </select>
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-xs font-bold text-slate-700">{labels.doseBasisLabel}</span>
                      <select value={manualDoseBasis} onChange={(event) => setManualDoseBasis(event.target.value as AreaUnit)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-bold text-slate-800 outline-none focus:border-emerald-500">
                        <option value="decimal">{labels.decimal}</option>
                        <option value="katha">{labels.katha}</option>
                        <option value="bigha">{labels.bigha}</option>
                        <option value="acre">{labels.acre}</option>
                        <option value="hectare">{labels.hectare}</option>
                      </select>
                    </label>
                  </div>
                  <p className="text-[11px] leading-5 text-sky-900">{labels.manualDoseNotice}</p>
                </div>}

                {exactPesticideProduct ? <>
                  <div className="rounded-xl border border-emerald-100 bg-white p-3">
                    <p className="text-xs font-extrabold text-emerald-950">{exactPesticideProduct.name[lang]}</p>
                    <p className="mt-2 text-[11px] font-bold text-slate-600">{labels.demoPackages}</p>
                    <ul className="mt-1 space-y-1 text-xs text-slate-700">
                      {exactPesticideProduct.variants.map((variant) => <li key={variant.id}>{variant.size[lang]} · {formatMarketplacePrice(variant.price, lang)}</li>)}
                    </ul>
                    {exactPesticideProduct.safetyNotice && <p className="mt-2 text-[11px] leading-5 text-amber-900">{exactPesticideProduct.safetyNotice[lang]}</p>}
                  </div>
                </> : <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-950">
                  {selectedPesticideProducts.length > 1 ? labels.ambiguousProduct : labels.noExactProduct}
                </p>}
              </div>}
            </Card>

            <Card className="space-y-4 p-4 sm:p-5">
              <AffectedLandFields
                labels={labels}
                land={land}
                onLandChange={onLandChange}
                areaUnit={areaUnit}
                onAreaUnitChange={handleCalculatorAreaUnitChange}
                rawValue={calculatorLandInput}
                onRawChange={handleCalculatorLandInput}
                errorMessage={calculationRequested && calculation && !calculation.ok && calculation.error === 'invalid-land' ? labels.invalidLand : undefined}
              />
              <PrimaryButton onClick={() => setCalculationRequested(true)} className="w-full sm:w-auto">
                <Calculator size={16} />{labels.calculateAmount}
              </PrimaryButton>
              {calculationRequested && calculation && !calculation.ok && <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-950">
                {calculation.error === 'missing-dose' ? labels.missingDose
                  : calculation.error === 'invalid-land' ? labels.invalidLand
                    : calculation.error === 'invalid-dose' ? labels.invalidDose : labels.invalidCalculation}
              </div>}
              {calculation?.ok && <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">{labels.calculationResultTitle}</p>
                    <h4 className="mt-1 text-sm font-extrabold text-emerald-950">{selectedPesticide?.name}</h4>
                  </div>
                  <p className="text-2xl font-black text-emerald-950">{formatCalculatorNumber(calculation.amount, lang)} {calculation.dose.unit}</p>
                </div>
                <div className="grid gap-3 border-t border-emerald-200 pt-3 sm:grid-cols-3">
                  <SummaryItem label={labels.resultAmount} value={`${formatCalculatorNumber(calculation.amount, lang)} ${calculation.dose.unit}`} />
                  <SummaryItem label={labels.resultLand} value={`${formatCalculatorNumber(calculation.landArea, lang)} ${unitLabel(lang, calculation.landUnit)}`} />
                  <SummaryItem label={labels.resultDose} value={`${formatCalculatorNumber(calculation.dose.value, lang)} ${calculation.dose.unit} / ${unitLabel(lang, calculation.dose.basis)}`} />
                </div>
                <p className="text-[11px] font-bold text-emerald-900">{calculation.source === 'verified-label' ? labels.verifiedDoseSource : labels.manualDoseSource}</p>
                {exactPesticideProduct && <div className="rounded-xl border border-emerald-200 bg-white/80 p-3">
                  <p className="text-xs font-extrabold text-emerald-950">{labels.packageEstimate}</p>
                  {calculation.packageEstimate ? <p className="mt-1 text-xs leading-5 text-slate-700">
                    {exactPesticideProduct.variants.find((variant) => variant.id === calculation.packageEstimate?.variantId)?.size[lang]} × {calculation.packageEstimate.packageQuantity} · {formatMarketplacePrice(calculation.packageEstimate.totalPrice, lang)}
                  </p> : <p className="mt-1 text-xs leading-5 text-slate-700">{labels.packageEstimateUnavailable}</p>}
                </div>}
              </div>}
            </Card>

            <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <p className="max-w-2xl text-xs leading-5 text-slate-600">
                {labels.marketplaceOrderNotice}
              </p>
              <PrimaryButton onClick={orderSelectedPesticide} disabled={!calculation?.ok || !exactPesticideProduct || exactPesticideProduct.variants.length === 0} className="w-full shrink-0 sm:w-auto">
                <Leaf size={15} />{labels.orderQuantity}
              </PrimaryButton>
            </Card>
          </>}
        </div> : <NoDiagnosisResult message={labels.noDiagnosis} />)}
      </section>
    )}

    <Modal open={confirmClearHistory} onClose={() => setConfirmClearHistory(false)} ariaLabel={labels.removeHistoryConfirm} size="max-w-md">
      <div className="flex shrink-0 items-center gap-3 border-b border-slate-100 p-5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-rose-50 text-rose-700"><Trash2 size={18}/></span><h3 className="text-base font-extrabold text-slate-900">{labels.removeHistoryConfirm}</h3></div>
      <div className="flex shrink-0 justify-end gap-2 p-5"><button type="button" onClick={() => setConfirmClearHistory(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50">{labels.cancel}</button><button type="button" onClick={clearHistory} className="rounded-xl bg-rose-700 px-4 py-2.5 text-sm font-extrabold text-white hover:bg-rose-800">{labels.confirmClear}</button></div>
    </Modal>
    {isPageScrolled && createPortal(<button type="button" onClick={openConsultation} aria-label="কৃষি পরামর্শক" title="কৃষি পরামর্শক" className="consultant-ai-gradient consultant-launcher-floating">
      <Sparkles size={25} strokeWidth={1.8} className="consultant-ai-sparkle" />
      <span className="consultant-launcher-label">কৃষি পরামর্শক</span>
    </button>, document.body)}
    {consultationOpen && <ConsultantChatPopup context={consultationContext} onClose={() => setConsultationOpen(false)} />}
  </div>;
}

function InfoList({ title, items }: { title: string; items: string[] }) {
  return <div>
    <h5 className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-500">{title}</h5>
    <ul className="space-y-2">{items.map((item) => <li key={item} className="flex gap-2 text-xs leading-5 text-slate-600"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />{item}</li>)}</ul>
  </div>;
}


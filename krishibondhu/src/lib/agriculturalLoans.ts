export type LoanPurpose =
  | 'seeds-inputs'
  | 'fertilizer-soil'
  | 'crop-protection'
  | 'irrigation-equipment'
  | 'harvest-postharvest'
  | 'other';

export type LoanCrop = 'rice' | 'potato' | 'tomato' | 'chili' | 'wheat' | 'mango';
export type LoanLandUnit = 'decimal' | 'katha' | 'bigha' | 'acre';
export type CropStage = 'land-preparation' | 'sowing' | 'vegetative' | 'flowering' | 'fruiting' | 'ready';
export type WeatherOutlook = 'favorable' | 'heat-risk' | 'flood-risk' | 'dry-spell';
export type InstallmentSchedule = 'monthly' | 'harvest-aligned';
export type LoanLocalText = { en: string; bn: string };

export interface LoanApplicationDraft {
  amount: number;
  purpose: LoanPurpose;
  customPurpose: string;
  crop: LoanCrop;
  landArea: number;
  landUnit: LoanLandUnit;
  cropStage: CropStage;
  expectedHarvestDate: string;
  weatherOutlook: WeatherOutlook;
  expectedYieldNote: string;
  repaymentMonths: number;
  installments: boolean;
  installmentSchedule: InstallmentSchedule;
}

export interface LoanOffer {
  id: string;
  name: string;
  providerName: string;
  providerType: 'bank' | 'ngo';
  providerProfile: LoanLocalText;
  minAmount: number;
  maxAmount: number;
  standardMaxMonths: number;
  extendedMaxMonths: number;
  annualInterestPercent: number;
  purposes: LoanPurpose[];
  supportedCrops: LoanCrop[];
  weatherHarvestTerms: LoanLocalText;
}

export interface LoanPlan {
  principal: number;
  interestCharge: number;
  installmentCharge: number;
  extensionMonths: number;
  extensionCharge: number;
  confirmationCharge: number;
  totalRepayment: number;
  installmentCount: number;
  estimatedInstallment: number;
}

export interface LoanRequest {
  id: string;
  profileId: string;
  offerId: string;
  offerName: string;
  providerName: string;
  providerType: 'bank' | 'ngo';
  submittedAt: string;
  status: 'submitted-demo';
  draft: LoanApplicationDraft;
  plan: LoanPlan;
}

export interface LoanApplicationState {
  demoVerified: boolean;
  hasContinued: boolean;
  selectedLoanId: string;
  draft: LoanApplicationDraft;
  requests: LoanRequest[];
}

export const LOAN_APPLICATION_STORAGE_KEY = 'krishibondhu.agricultural-loans.v1';
export const PLATFORM_CONFIRMATION_CHARGE = 50;
export const INSTALLMENT_CHARGE = 0;
export const EXTENDED_TIMELINE_RATE_PER_MONTH = 0.01;
export const MAX_ELIGIBLE_LIMIT = 150_000;
export const TOTAL_AVAILABLE_POOL = 4_500_000;

export const LOAN_OFFERS: LoanOffer[] = [
  {
    id: 'seasonal-bank-demo',
    name: 'Seasonal Crop Input Loan',
    providerName: 'KrishiBondhu Demo Partner Bank',
    providerType: 'bank',
    providerProfile: {
      en: 'Illustrative partner-bank profile for seasonal seeds, fertilizer and crop-protection expenses. This is not a real bank offer.',
      bn: 'মৌসুমি বীজ, সার ও ফসল সুরক্ষার খরচের জন্য নমুনা ব্যাংক-প্রোফাইল। এটি বাস্তব ব্যাংক-প্রস্তাব নয়।',
    },
    minAmount: 5_000,
    maxAmount: 100_000,
    standardMaxMonths: 12,
    extendedMaxMonths: 24,
    annualInterestPercent: 8,
    purposes: ['seeds-inputs', 'fertilizer-soil', 'crop-protection'],
    supportedCrops: ['rice', 'potato', 'tomato', 'chili', 'wheat', 'mango'],
    weatherHarvestTerms: {
      en: 'Repayment dates can be aligned with the editable harvest forecast; weather outlook is advisory only.',
      bn: 'সম্পাদনাযোগ্য ফসল তোলার পূর্বাভাসের সঙ্গে পরিশোধের তারিখ মেলানো যায়; আবহাওয়ার তথ্য শুধু পরামর্শমূলক।',
    },
  },
  {
    id: 'smallholder-ngo-demo',
    name: 'Smallholder Harvest Advance',
    providerName: 'KrishiBondhu Demo Farmer NGO',
    providerType: 'ngo',
    providerProfile: {
      en: 'Illustrative community-finance profile for smallholder crop inputs and harvest preparation. This is not a real NGO offer.',
      bn: 'ক্ষুদ্র কৃষকের উপকরণ ও ফসল প্রস্তুতির জন্য নমুনা কমিউনিটি-ফাইন্যান্স প্রোফাইল। এটি বাস্তব এনজিও-প্রস্তাব নয়।',
    },
    minAmount: 3_000,
    maxAmount: 50_000,
    standardMaxMonths: 9,
    extendedMaxMonths: 18,
    annualInterestPercent: 6.5,
    purposes: ['seeds-inputs', 'fertilizer-soil', 'harvest-postharvest'],
    supportedCrops: ['rice', 'potato', 'tomato', 'chili'],
    weatherHarvestTerms: {
      en: 'Designed in this demo for shorter harvest-linked repayment schedules.',
      bn: 'এই ডেমোতে স্বল্পমেয়াদি ফসল-সংযুক্ত পরিশোধের জন্য তৈরি।',
    },
  },
  {
    id: 'equipment-bank-demo',
    name: 'Farm Equipment Finance',
    providerName: 'KrishiBondhu Demo Agricultural Bank',
    providerType: 'bank',
    providerProfile: {
      en: 'Illustrative equipment-finance profile for irrigation, small tools and post-harvest equipment. This is not a real bank offer.',
      bn: 'সেচ, ছোট যন্ত্র ও ফসল-পরবর্তী সরঞ্জামের জন্য নমুনা যন্ত্রপাতি-অর্থায়ন প্রোফাইল। এটি বাস্তব ব্যাংক-প্রস্তাব নয়।',
    },
    minAmount: 20_000,
    maxAmount: 250_000,
    standardMaxMonths: 18,
    extendedMaxMonths: 30,
    annualInterestPercent: 10,
    purposes: ['irrigation-equipment', 'harvest-postharvest'],
    supportedCrops: ['rice', 'potato', 'tomato', 'chili', 'wheat', 'mango'],
    weatherHarvestTerms: {
      en: 'Longer equipment term shown for demonstration; no live weather or lender eligibility check is performed.',
      bn: 'ডেমোর জন্য দীর্ঘ যন্ত্রপাতি-ঋণের মেয়াদ দেখানো হয়েছে; লাইভ আবহাওয়া বা ঋণদাতার যোগ্যতা যাচাই হয় না।',
    },
  },
  {
    id: 'women-farmer-ngo-demo',
    name: 'Women Farmer Seasonal Support',
    providerName: 'KrishiBondhu Demo Community NGO',
    providerType: 'ngo',
    providerProfile: {
      en: 'Illustrative community-finance profile for seasonal farm inputs and crop care. This is not a real NGO offer.',
      bn: 'মৌসুমি কৃষি উপকরণ ও ফসল পরিচর্যার জন্য নমুনা কমিউনিটি-ফাইন্যান্স প্রোফাইল। এটি বাস্তব এনজিও-প্রস্তাব নয়।',
    },
    minAmount: 5_000,
    maxAmount: 80_000,
    standardMaxMonths: 6,
    extendedMaxMonths: 18,
    annualInterestPercent: 7.5,
    purposes: ['seeds-inputs', 'fertilizer-soil', 'crop-protection', 'other'],
    supportedCrops: ['rice', 'potato', 'tomato', 'chili', 'mango'],
    weatherHarvestTerms: {
      en: 'A short seasonal schedule with an editable predicted harvest date in this demo.',
      bn: 'এই ডেমোতে সম্পাদনাযোগ্য সম্ভাব্য ফসল তোলার তারিখসহ স্বল্পমেয়াদি মৌসুমি পরিশোধ-সূচি।',
    },
  },
];

export function createDefaultLoanDraft(): LoanApplicationDraft {
  return {
    amount: 0,
    purpose: 'seeds-inputs',
    customPurpose: '',
    crop: 'rice',
    landArea: 1,
    landUnit: 'bigha',
    cropStage: 'vegetative',
    expectedHarvestDate: expectedHarvestDate('rice', 'vegetative'),
    weatherOutlook: 'favorable',
    expectedYieldNote: 'Demo estimate: adjust this note to match your field conditions.',
    repaymentMonths: 6,
    installments: true,
    installmentSchedule: 'monthly',
  };
}

const cropHarvestDays: Record<LoanCrop, number> = {
  rice: 110,
  potato: 90,
  tomato: 85,
  chili: 120,
  wheat: 115,
  mango: 150,
};

const stageAdjustments: Record<CropStage, number> = {
  'land-preparation': 25,
  sowing: 10,
  vegetative: 0,
  flowering: -20,
  fruiting: -35,
  ready: -60,
};

export function expectedHarvestDate(crop: LoanCrop, stage: CropStage): string {
  const date = new Date();
  date.setDate(date.getDate() + Math.max(7, cropHarvestDays[crop] + stageAdjustments[stage]));
  return date.toISOString().slice(0, 10);
}

export function calculateLoanPlan(
  offer: LoanOffer,
  amount: number,
  repaymentMonths: number,
  installments: boolean,
  schedule: InstallmentSchedule,
): LoanPlan {
  const principal = Math.max(0, Math.round(amount));
  const months = Math.max(1, Math.round(repaymentMonths));
  const extensionMonths = Math.max(0, months - offer.standardMaxMonths);
  const interestCharge = Math.round(principal * (offer.annualInterestPercent / 100) * (months / 12));
  const extensionCharge = Math.round(principal * EXTENDED_TIMELINE_RATE_PER_MONTH * extensionMonths);
  const installmentCharge = INSTALLMENT_CHARGE;
  const confirmationCharge = PLATFORM_CONFIRMATION_CHARGE;
  const totalRepayment = principal + interestCharge + extensionCharge + installmentCharge + confirmationCharge;
  const installmentCount = installments
    ? schedule === 'monthly' ? months : Math.min(3, months)
    : 1;

  return {
    principal,
    interestCharge,
    installmentCharge,
    extensionMonths,
    extensionCharge,
    confirmationCharge,
    totalRepayment,
    installmentCount,
    estimatedInstallment: Math.round(totalRepayment / installmentCount),
  };
}

export function createDefaultLoanState(): LoanApplicationState {
  return {
    demoVerified: false,
    hasContinued: false,
    selectedLoanId: '',
    draft: createDefaultLoanDraft(),
    requests: [],
  };
}

export function readLoanApplicationState(storageKey: string): { state: LoanApplicationState; failed: boolean } {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return { state: createDefaultLoanState(), failed: false };
    const parsed: unknown = JSON.parse(raw);
    if (!isLoanApplicationState(parsed)) return { state: createDefaultLoanState(), failed: true };
    return { state: parsed, failed: false };
  } catch {
    return { state: createDefaultLoanState(), failed: true };
  }
}

export function writeLoanApplicationState(storageKey: string, state: LoanApplicationState): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    throw new Error('Could not save your loan draft in this browser. Check local storage and try again.');
  }
}

function isLoanApplicationState(value: unknown): value is LoanApplicationState {
  if (!value || typeof value !== 'object') return false;
  const state = value as Partial<LoanApplicationState>;
  if (typeof state.demoVerified !== 'boolean'
    || typeof state.hasContinued !== 'boolean'
    || typeof state.selectedLoanId !== 'string'
    || !isLoanApplicationDraft(state.draft)
    || !Array.isArray(state.requests)) return false;
  return state.requests.every(isLoanRequest);
}

function isLoanApplicationDraft(value: unknown): value is LoanApplicationDraft {
  if (!value || typeof value !== 'object') return false;
  const draft = value as Partial<LoanApplicationDraft>;
  return typeof draft.amount === 'number' && Number.isFinite(draft.amount) && draft.amount >= 0
    && isOneOf(draft.purpose, ['seeds-inputs', 'fertilizer-soil', 'crop-protection', 'irrigation-equipment', 'harvest-postharvest', 'other'])
    && typeof draft.customPurpose === 'string'
    && isOneOf(draft.crop, ['rice', 'potato', 'tomato', 'chili', 'wheat', 'mango'])
    && typeof draft.landArea === 'number' && Number.isFinite(draft.landArea) && draft.landArea > 0
    && isOneOf(draft.landUnit, ['decimal', 'katha', 'bigha', 'acre'])
    && isOneOf(draft.cropStage, ['land-preparation', 'sowing', 'vegetative', 'flowering', 'fruiting', 'ready'])
    && typeof draft.expectedHarvestDate === 'string'
    && isOneOf(draft.weatherOutlook, ['favorable', 'heat-risk', 'flood-risk', 'dry-spell'])
    && typeof draft.expectedYieldNote === 'string'
    && typeof draft.repaymentMonths === 'number' && Number.isFinite(draft.repaymentMonths) && draft.repaymentMonths >= 1
    && typeof draft.installments === 'boolean'
    && isOneOf(draft.installmentSchedule, ['monthly', 'harvest-aligned']);
}

function isLoanRequest(value: unknown): value is LoanRequest {
  if (!value || typeof value !== 'object') return false;
  const request = value as Partial<LoanRequest>;
  return typeof request.id === 'string'
    && typeof request.profileId === 'string'
    && typeof request.offerId === 'string'
    && typeof request.offerName === 'string'
    && typeof request.providerName === 'string'
    && (request.providerType === 'bank' || request.providerType === 'ngo')
    && typeof request.submittedAt === 'string'
    && request.status === 'submitted-demo'
    && isLoanApplicationDraft(request.draft)
    && isLoanPlan(request.plan);
}

function isLoanPlan(value: unknown): value is LoanPlan {
  if (!value || typeof value !== 'object') return false;
  const plan = value as Partial<LoanPlan>;
  return ['principal', 'interestCharge', 'installmentCharge', 'extensionMonths', 'extensionCharge', 'confirmationCharge', 'totalRepayment', 'installmentCount', 'estimatedInstallment']
    .every((field) => typeof plan[field as keyof LoanPlan] === 'number' && Number.isFinite(plan[field as keyof LoanPlan]));
}

function isOneOf<T extends string>(value: unknown, options: readonly T[]): value is T {
  return typeof value === 'string' && options.includes(value as T);
}

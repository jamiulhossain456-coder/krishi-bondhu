import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import {
  AlertTriangle, ArrowDown, ArrowLeft, ArrowRight, BadgeCheck, CalendarDays, CheckCircle2,
  CircleDollarSign, FileCheck2, HandCoins, LockKeyhole,
  ShieldCheck, Sprout, Wallet,
} from 'lucide-react';
import type { Language } from '../../types';
import { hasUserRole, type SessionUser } from '../../lib/auth';
import {
  calculateLoanPlan, expectedHarvestDate, LOAN_APPLICATION_STORAGE_KEY,
  LOAN_OFFERS, MAX_ELIGIBLE_LIMIT, readLoanApplicationState,
  TOTAL_AVAILABLE_POOL, writeLoanApplicationState,
} from '../../lib/agriculturalLoans';
import type {
  CropStage, InstallmentSchedule, LoanApplicationDraft, LoanApplicationState, LoanCrop,
  LoanLandUnit, LoanOffer, LoanPurpose, LoanRequest, WeatherOutlook,
} from '../../lib/agriculturalLoans';
import { Card, PrimaryButton, SectionTitle, SmallTag } from '../ui';
import { Modal } from '../ui/Modal';

type Props = {
  lang: Language;
  currentUser: SessionUser | null;
  onOpenAuth: () => void;
};

type SortBy = 'recommended' | 'lowest-cost' | 'lowest-installment' | 'longest-term' | 'highest-amount';

const copy = {
  en: {
    eyebrow: 'AGRICULTURAL FINANCE · LOCAL DEMO',
    title: 'Agricultural Loan',
    subtitle: 'Compare sample seasonal loan offers and review a transparent repayment estimate before applying.',
    step1: 'Step 1 · Start with the amount',
    amount: 'Desired loan amount (৳)',
    amountHint: 'Enter the amount you need. Suitable sample offers update as you type.',
    continue: 'Check Available Loans & Continue',
    viewLoans: 'View Available Loans',
    proceed: 'Continue',
    verifyRequired: 'Verified account access required',
    verifyHint: 'Loan requests are limited to signed-in Buyer or Farmer accounts with verification enabled.',
    verifyAction: 'Enable demo verification',
    resetVerify: 'Reset demo verification',
    verified: 'Demo-verified account',
    verifiedNote: 'This local testing flag is not KYC, identity verification or lender approval.',
    signIn: 'Sign in as a Buyer or Farmer to verify',
    lock: 'Applications are locked until verification is complete.',
    maxEligible: 'Maximum eligible limit',
    pool: 'Available partner pool',
    available: 'Amount is within the demo limit',
    unavailable: 'Requested amount is outside the available demo limits',
    matching: 'Matching repayment preview',
    standardTerm: 'Standard maximum',
    month: 'months',
    principal: 'Loan principal',
    interest: 'Illustrative lender interest',
    installmentFee: 'Extra installment charge',
    extensionFee: 'Extended-timeline charge',
    confirmationFee: 'Website confirmation charge',
    totalRepayment: 'Estimated total repayment',
    estimatedInstallment: 'Estimated installment',
    monthly: 'Monthly installment',
    atHarvest: 'Harvest-aligned installment',
    atMaturity: 'Estimated amount due at maturity',
    purpose: 'What will you do with this money?',
    purposePlaceholder: 'Choose a loan purpose',
    seeds: 'Seeds & Inputs',
    fertilizer: 'Fertilizer & Soil Care',
    protection: 'Crop Protection / Pesticide',
    irrigation: 'Irrigation & Equipment',
    harvest: 'Harvest & Post-Harvest',
    other: 'Other',
    customPurpose: 'Describe your purpose',
    cropInfo: 'Crop & weather-predicted expected harvest',
    crop: 'Crop name / type',
    land: 'Cultivated land area',
    unit: 'Land unit',
    decimal: 'Shotok / Shotangsho / Decimal',
    katha: 'Katha',
    bigha: 'Bigha',
    acre: 'Acre',
    stage: 'Current crop stage',
    landPreparation: 'Land preparation',
    sowing: 'Sowing / transplanting',
    vegetative: 'Vegetative growth',
    flowering: 'Flowering',
    fruiting: 'Fruiting / grain filling',
    ready: 'Ready for harvest',
    harvestDate: 'Expected harvest date / window',
    weather: 'Weather forecast outlook (demo)',
    favorable: 'Favorable rainfall outlook',
    heatRisk: 'Heat risk',
    floodRisk: 'Flood / waterlogging risk',
    drySpell: 'Dry spell risk',
    yieldNote: 'Predicted harvest-yield note (editable)',
    weatherNote: 'Forecast and yield are illustrative and editable; no live weather service is connected.',
    repayment: 'Repayment duration & plan',
    repaymentMonths: 'Repayment duration (months)',
    standardMax: 'Standard maximum allowed',
    extendedWarning: 'Extended repayment timeline',
    extendedText: (months: number, fee: string) => `Your selected term exceeds the standard limit by ${months} month(s). An illustrative 1% of principal per extra month is added: ${fee}.`,
    extensionPolicy: 'Beyond the selected offer’s standard maximum, this demo adds 1% of principal per extra month (up to the offer’s extended maximum).',
    extensionUnavailable: 'This repayment period is beyond this offer’s extended maximum.',
    installments: 'Pay in installments',
    installmentNoFee: '৳0 extra installment charge',
    monthlyPlan: 'Monthly',
    harvestPlan: 'Harvest-aligned',
    planEnabled: 'Installments are enabled; select a schedule.',
    planDisabled: 'Single repayment at maturity; no installment surcharge.',
    sort: 'Sort by',
    recommended: 'Recommended match',
    lowestCost: 'Lowest total cost',
    lowestInstallment: 'Lowest monthly installment',
    longestTerm: 'Longest repayment months',
    highestAmount: 'Highest available amount',
    suggestions: 'Suggested Loans',
    suggestionHint: 'Suggestions use the requested amount, purpose, repayment term and editable harvest/weather details.',
    bank: 'Verified Bank · Demo',
    ngo: 'Verified NGO · Demo',
    availableAmount: 'Available loan amount',
    viewDetails: 'View Details',
    selectApply: 'Select / Apply',
    noOffers: 'No sample offer matches this amount and the demo eligibility limit. Try another amount.',
    details: 'Loan offer details',
    provider: 'Provider profile',
    exactLimits: 'Exact loan limits',
    interestRate: 'Illustrative annual interest',
    termRules: 'Standard vs. extended timeline',
    extendedMax: 'Extended maximum',
    installmentSchedule: 'Installment schedule',
    weatherEligibility: 'Weather / harvest eligibility',
    eligibleCrops: 'Crop eligibility (demo)',
    weatherEligibilityText: 'Your editable harvest date is used only for a demo match. The forecast does not determine real lender eligibility.',
    apply: 'Confirm & Submit Demo Request',
    submitted: 'Demo loan request saved',
    submittedTitle: 'Submitted loan requests',
    status: 'Demo request · not sent to a lender',
    requestAmount: 'Requested principal',
    close: 'Close',
    amountError: 'Enter a positive amount before continuing.',
    verificationError: 'Sign in as a Buyer or Farmer and complete verification before submitting a request.',
    eligibilityError: 'This amount, term or offer is outside the demo eligibility range.',
    storageError: 'Could not load or save loan information in this browser. Check local storage and try again.',
    disclaimer: 'Prototype only: providers, available funds, interest, extension charges, confirmation fee, forecast and eligibility are illustrative. No real bank or NGO is verified, no loan is approved or disbursed, and no lender receives an application. Verify all real terms directly with a regulated lender.',
    legacy: 'Existing input voucher & farm score demo',
    legacyHint: 'The previous voucher and explainable farm-score tools remain available here.',
    verifiedProfile: 'Account',
    harvestIn: 'Estimated harvest in',
    monthShort: 'mo.',
    purposeMatch: 'Purpose match',
    purposeNoMatch: 'General-purpose option',
    savings: 'No extra fee for installment scheduling.',
    requestDate: 'Submitted',
  },
  bn: {
    eyebrow: 'কৃষি অর্থায়ন · স্থানীয় ডেমো',
    title: 'কৃষি ঋণ',
    subtitle: 'নমুনা ঋণ প্রস্তাব তুলনা করুন এবং আবেদন করার আগে স্বচ্ছ পরিশোধের হিসাব দেখুন।',
    step1: 'ধাপ ১ · ঋণের পরিমাণ দিয়ে শুরু করুন',
    amount: 'কাঙ্ক্ষিত ঋণের পরিমাণ (৳)',
    amountHint: 'আপনার প্রয়োজনীয় পরিমাণ লিখুন। টাইপ করার সঙ্গে সঙ্গে উপযুক্ত নমুনা প্রস্তাব দেখুন।',
    continue: 'উপলভ্য ঋণ দেখুন ও এগিয়ে যান',
    viewLoans: 'উপলভ্য ঋণ দেখুন',
    proceed: 'এগিয়ে যান',
    verifyRequired: 'যাচাইকৃত অ্যাকাউন্ট প্রয়োজন',
    verifyHint: 'শুধু সাইন-ইন করা ও যাচাইকরণ চালু থাকা ক্রেতা বা কৃষক অ্যাকাউন্ট থেকে ঋণের অনুরোধ করা যাবে।',
    verifyAction: 'ডেমো যাচাইকরণ চালু করুন',
    resetVerify: 'ডেমো যাচাইকরণ বন্ধ করুন',
    verified: 'ডেমো-যাচাইকৃত অ্যাকাউন্ট',
    verifiedNote: 'এই স্থানীয় পরীক্ষার চিহ্ন KYC, পরিচয় যাচাই বা ঋণদাতার অনুমোদন নয়।',
    signIn: 'যাচাই করতে ক্রেতা বা কৃষক হিসেবে লগ ইন করুন',
    lock: 'যাচাইকরণ সম্পন্ন না হওয়া পর্যন্ত আবেদন লক থাকবে।',
    maxEligible: 'সর্বোচ্চ যোগ্যতার সীমা',
    pool: 'পার্টনারদের ডেমো তহবিল',
    available: 'পরিমাণটি ডেমো সীমার মধ্যে',
    unavailable: 'চাওয়া পরিমাণ উপলভ্য ডেমো সীমার বাইরে',
    matching: 'মিল থাকা পরিশোধের হিসাব',
    standardTerm: 'সাধারণ সর্বোচ্চ মেয়াদ',
    month: 'মাস',
    principal: 'ঋণের মূলধন',
    interest: 'উদাহরণ ঋণদাতা সুদ',
    installmentFee: 'কিস্তির অতিরিক্ত চার্জ',
    extensionFee: 'বর্ধিত মেয়াদের চার্জ',
    confirmationFee: 'ওয়েবসাইট নিশ্চিতকরণ চার্জ',
    totalRepayment: 'আনুমানিক মোট পরিশোধ',
    estimatedInstallment: 'আনুমানিক কিস্তি',
    monthly: 'মাসিক কিস্তি',
    atHarvest: 'ফসল তোলার সঙ্গে মিলিয়ে কিস্তি',
    atMaturity: 'মেয়াদ শেষে আনুমানিক পরিশোধ',
    purpose: 'এই টাকা দিয়ে কী করবেন?',
    purposePlaceholder: 'ঋণের উদ্দেশ্য বাছুন',
    seeds: 'বীজ ও উপকরণ',
    fertilizer: 'সার ও মাটির যত্ন',
    protection: 'ফসল সুরক্ষা / কীটনাশক',
    irrigation: 'সেচ ও সরঞ্জাম',
    harvest: 'ফসল তোলা ও পরবর্তী পরিচর্যা',
    other: 'অন্যান্য',
    customPurpose: 'উদ্দেশ্য লিখুন',
    cropInfo: 'ফসল ও আবহাওয়াভিত্তিক সম্ভাব্য ফসল তোলার তথ্য',
    crop: 'ফসলের নাম / ধরন',
    land: 'চাষের জমির পরিমাণ',
    unit: 'জমির একক',
    decimal: 'শতক / শতাংশ / ডেসিমেল',
    katha: 'কাঠা',
    bigha: 'বিঘা',
    acre: 'একর',
    stage: 'বর্তমান ফসলের পর্যায়',
    landPreparation: 'জমি প্রস্তুতি',
    sowing: 'বপন / চারা রোপণ',
    vegetative: 'বৃদ্ধির পর্যায়',
    flowering: 'ফুল আসা',
    fruiting: 'ফল / দানা ভরা',
    ready: 'ফসল তোলার উপযোগী',
    harvestDate: 'সম্ভাব্য ফসল তোলার তারিখ / সময়',
    weather: 'আবহাওয়ার পূর্বাভাস (ডেমো)',
    favorable: 'অনুকূল বৃষ্টির সম্ভাবনা',
    heatRisk: 'তাপপ্রবাহের ঝুঁকি',
    floodRisk: 'বন্যা / জলাবদ্ধতার ঝুঁকি',
    drySpell: 'অনাবৃষ্টির ঝুঁকি',
    yieldNote: 'সম্ভাব্য ফলনের নোট (সম্পাদনাযোগ্য)',
    weatherNote: 'পূর্বাভাস ও ফলন উদাহরণমাত্র এবং সম্পাদনাযোগ্য; লাইভ আবহাওয়া সেবা যুক্ত নেই।',
    repayment: 'পরিশোধের মেয়াদ ও পদ্ধতি',
    repaymentMonths: 'পরিশোধের মেয়াদ (মাস)',
    standardMax: 'সাধারণ সর্বোচ্চ সীমা',
    extendedWarning: 'বর্ধিত পরিশোধের মেয়াদ',
    extendedText: (months: number, fee: string) => `নির্বাচিত মেয়াদ সাধারণ সীমার চেয়ে ${months} মাস বেশি। অতিরিক্ত প্রতি মাসে মূলধনের উদাহরণ ১% চার্জ যোগ হবে: ${fee}।`,
    extensionPolicy: 'নির্বাচিত ঋণের সাধারণ সর্বোচ্চ মেয়াদের পরে প্রতি অতিরিক্ত মাসে মূলধনের ১% ডেমো চার্জ যোগ হয় (ঋণের বর্ধিত সর্বোচ্চ সীমা পর্যন্ত)।',
    extensionUnavailable: 'এই পরিশোধের মেয়াদ ঋণের বর্ধিত সর্বোচ্চ সীমার বাইরে।',
    installments: 'কিস্তিতে পরিশোধ',
    installmentNoFee: 'কিস্তিতে ৳০ অতিরিক্ত চার্জ',
    monthlyPlan: 'মাসিক',
    harvestPlan: 'ফসল তোলার সময়ভিত্তিক',
    planEnabled: 'কিস্তি চালু; একটি সময়সূচি বাছুন।',
    planDisabled: 'মেয়াদ শেষে একবারে পরিশোধ; কিস্তির অতিরিক্ত চার্জ নেই।',
    sort: 'সাজানোর ধরন',
    recommended: 'সেরা মিল',
    lowestCost: 'সর্বনিম্ন মোট খরচ',
    lowestInstallment: 'সর্বনিম্ন মাসিক কিস্তি',
    longestTerm: 'সবচেয়ে দীর্ঘ পরিশোধ মেয়াদ',
    highestAmount: 'সর্বোচ্চ ঋণ পরিমাণ',
    suggestions: 'আপনার জন্য ঋণ প্রস্তাব',
    suggestionHint: 'প্রস্তাবগুলো চাওয়া পরিমাণ, উদ্দেশ্য, মেয়াদ এবং সম্পাদনাযোগ্য ফসল/আবহাওয়ার তথ্য অনুযায়ী সাজানো।',
    bank: 'যাচাইকৃত ব্যাংক · ডেমো',
    ngo: 'যাচাইকৃত এনজিও · ডেমো',
    availableAmount: 'উপলভ্য ঋণের পরিমাণ',
    viewDetails: 'বিস্তারিত দেখুন',
    selectApply: 'বাছুন / আবেদন',
    noOffers: 'এই পরিমাণ ও ডেমো যোগ্যতার সীমায় কোনো নমুনা প্রস্তাব মেলেনি। অন্য পরিমাণ চেষ্টা করুন।',
    details: 'ঋণ প্রস্তাবের বিস্তারিত',
    provider: 'প্রদানকারীর পরিচিতি',
    exactLimits: 'নির্দিষ্ট ঋণসীমা',
    interestRate: 'উদাহরণ বার্ষিক সুদ',
    termRules: 'সাধারণ ও বর্ধিত মেয়াদ',
    extendedMax: 'বর্ধিত সর্বোচ্চ সীমা',
    installmentSchedule: 'কিস্তির সময়সূচি',
    weatherEligibility: 'আবহাওয়া / ফসল তোলার যোগ্যতা',
    eligibleCrops: 'ফসলের যোগ্যতা (ডেমো)',
    weatherEligibilityText: 'সম্পাদনাযোগ্য ফসল তোলার তারিখ শুধু ডেমো মিল নির্ধারণে ব্যবহৃত হয়। পূর্বাভাস প্রকৃত ঋণদাতার যোগ্যতা নির্ধারণ করে না।',
    apply: 'নিশ্চিত করে ডেমো অনুরোধ পাঠান',
    submitted: 'ডেমো ঋণ অনুরোধ সংরক্ষিত হয়েছে',
    submittedTitle: 'পাঠানো ঋণ অনুরোধ',
    status: 'ডেমো অনুরোধ · ঋণদাতার কাছে পাঠানো হয়নি',
    requestAmount: 'চাওয়া মূলধন',
    close: 'বন্ধ করুন',
    amountError: 'এগোনোর আগে শূন্যের বেশি পরিমাণ দিন।',
    verificationError: 'আবেদন পাঠাতে ক্রেতা বা কৃষক হিসেবে লগ ইন ও যাচাইকরণ সম্পন্ন করুন।',
    eligibilityError: 'এই পরিমাণ, মেয়াদ বা প্রস্তাব ডেমো যোগ্যতার সীমার বাইরে।',
    storageError: 'এই ব্রাউজারে ঋণের তথ্য পড়া বা সংরক্ষণ করা যায়নি। লোকাল স্টোরেজ পরীক্ষা করে আবার চেষ্টা করুন।',
    disclaimer: 'শুধু প্রোটোটাইপ: প্রদানকারী, তহবিল, সুদ, বর্ধিত মেয়াদের চার্জ, নিশ্চিতকরণ ফি, পূর্বাভাস ও যোগ্যতা উদাহরণমাত্র। কোনো বাস্তব ব্যাংক বা এনজিও যাচাই করা হয়নি, ঋণ অনুমোদন বা বিতরণ হয় না, এবং কোনো ঋণদাতার কাছে আবেদন পাঠানো হয় না। বাস্তব শর্ত নিয়ন্ত্রিত ঋণদাতার কাছ থেকে যাচাই করুন।',
    legacy: 'আগের ইনপুট ভাউচার ও কৃষি স্কোর ডেমো',
    legacyHint: 'আগের ভাউচার ও ব্যাখ্যাযোগ্য কৃষি-স্কোর সুবিধা এখানেও রাখা হয়েছে।',
    verifiedProfile: 'অ্যাকাউন্ট',
    harvestIn: 'ফসল তুলতে আনুমানিক',
    monthShort: 'মাস',
    purposeMatch: 'উদ্দেশ্যের মিল',
    purposeNoMatch: 'সাধারণ ব্যবহারের প্রস্তাব',
    savings: 'কিস্তির সময়সূচির জন্য কোনো অতিরিক্ত ফি নেই।',
    requestDate: 'পাঠানোর সময়',
  },
} as const;

const cropOptions: { id: LoanCrop; en: string; bn: string; yield: { en: string; bn: string } }[] = [
  { id: 'rice', en: 'Rice / Paddy', bn: 'ধান', yield: { en: 'Demo estimate: 18–22 maunds per bigha; adjust to local variety and field records.', bn: 'ডেমো অনুমান: প্রতি বিঘায় ১৮–২২ মণ; স্থানীয় জাত ও জমির তথ্য অনুযায়ী সম্পাদনা করুন।' } },
  { id: 'potato', en: 'Potato', bn: 'আলু', yield: { en: 'Demo estimate: 70–90 maunds per bigha; adjust to local variety and field records.', bn: 'ডেমো অনুমান: প্রতি বিঘায় ৭০–৯০ মণ; স্থানীয় জাত ও জমির তথ্য অনুযায়ী সম্পাদনা করুন।' } },
  { id: 'tomato', en: 'Tomato', bn: 'টমেটো', yield: { en: 'Demo estimate: 35–50 maunds per bigha; adjust to local variety and field records.', bn: 'ডেমো অনুমান: প্রতি বিঘায় ৩৫–৫০ মণ; স্থানীয় জাত ও জমির তথ্য অনুযায়ী সম্পাদনা করুন।' } },
  { id: 'chili', en: 'Chili', bn: 'মরিচ', yield: { en: 'Demo estimate: 12–18 maunds per bigha; adjust to local variety and field records.', bn: 'ডেমো অনুমান: প্রতি বিঘায় ১২–১৮ মণ; স্থানীয় জাত ও জমির তথ্য অনুযায়ী সম্পাদনা করুন।' } },
  { id: 'wheat', en: 'Wheat', bn: 'গম', yield: { en: 'Demo estimate: 12–16 maunds per bigha; adjust to local variety and field records.', bn: 'ডেমো অনুমান: প্রতি বিঘায় ১২–১৬ মণ; স্থানীয় জাত ও জমির তথ্য অনুযায়ী সম্পাদনা করুন।' } },
  { id: 'mango', en: 'Mango', bn: 'আম', yield: { en: 'Demo estimate: seasonal yield varies widely; edit this note for your orchard.', bn: 'ডেমো অনুমান: মৌসুমভেদে ফলন অনেক বদলায়; বাগানের তথ্য অনুযায়ী সম্পাদনা করুন।' } },
];

const stages: { id: CropStage; key: 'landPreparation' | 'sowing' | 'vegetative' | 'flowering' | 'fruiting' | 'ready' }[] = [
  { id: 'land-preparation', key: 'landPreparation' }, { id: 'sowing', key: 'sowing' },
  { id: 'vegetative', key: 'vegetative' }, { id: 'flowering', key: 'flowering' },
  { id: 'fruiting', key: 'fruiting' }, { id: 'ready', key: 'ready' },
];

function formatMoney(value: number, lang: Language): string {
  return `৳${Math.round(value).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US')}`;
}

function harvestMonths(date: string): number {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return 1;
  return Math.max(1, Math.ceil((parsed.getTime() - Date.now()) / (30 * 24 * 60 * 60 * 1000)));
}

function matchScore(offer: LoanOffer, draft: LoanApplicationDraft): number {
  let score = offer.purposes.includes(draft.purpose) ? 50 : 0;
  score += offer.supportedCrops.includes(draft.crop) ? 20 : -10;
  score += draft.repaymentMonths <= offer.standardMaxMonths ? 25 : -10;
  score += draft.repaymentMonths >= harvestMonths(draft.expectedHarvestDate) ? 15 : -5;
  if (draft.weatherOutlook === 'flood-risk' && offer.providerType === 'ngo') score += 5;
  return score;
}

export default function AgriculturalLoan({ lang, currentUser, onOpenAuth }: Props) {
  const text = copy[lang];
  const profileId = currentUser?.id ?? 'guest';
  const storageKey = `${LOAN_APPLICATION_STORAGE_KEY}:${profileId}`;
  const [initialState] = useState(() => readLoanApplicationState(storageKey));
  const [state, setState] = useState<LoanApplicationState>(initialState.state);
  const [storageError, setStorageError] = useState(initialState.failed);
  const [stepError, setStepError] = useState('');
  const [guidedStep, setGuidedStep] = useState<1 | 2 | 3 | 4 | 5>(initialState.state.hasContinued ? 2 : 1);
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [landAreaInput, setLandAreaInput] = useState(String(initialState.state.draft.landArea));
  const [repaymentInput, setRepaymentInput] = useState(String(initialState.state.draft.repaymentMonths));
  const [validationAttempted, setValidationAttempted] = useState<3 | 4 | null>(null);
  const [transitioning, setTransitioning] = useState(false);
  const transitionLock = useRef(false);
  const transitionTimeout = useRef<number | null>(null);
  const [applicationError, setApplicationError] = useState('');
  const [notice, setNotice] = useState('');
  const [sortBy, setSortBy] = useState<SortBy>('recommended');
  const [detailsOffer, setDetailsOffer] = useState<LoanOffer | null>(null);

  useEffect(() => () => {
    if (transitionTimeout.current !== null) window.clearTimeout(transitionTimeout.current);
  }, []);

  const hasAuthorizedRole = hasUserRole(currentUser, 'farmer') || hasUserRole(currentUser, 'buyer');
  const canApply = hasAuthorizedRole && state.demoVerified;
  const amountWithinLimit = state.draft.amount > 0 && state.draft.amount <= MAX_ELIGIBLE_LIMIT;
  const amountMatchingOffers = amountWithinLimit ? LOAN_OFFERS.filter((offer) => state.draft.amount >= offer.minAmount && state.draft.amount <= offer.maxAmount) : [];

  const matchingOffers = useMemo(() => {
    const matches = LOAN_OFFERS.filter((offer) =>
      amountWithinLimit
      && state.draft.amount >= offer.minAmount
      && state.draft.amount <= offer.maxAmount
      && state.draft.repaymentMonths <= offer.extendedMaxMonths,
    );
    return matches.sort((a, b) => {
      if (sortBy === 'lowest-cost') {
        return calculateLoanPlan(a, state.draft.amount, state.draft.repaymentMonths, state.draft.installments, state.draft.installmentSchedule).totalRepayment
          - calculateLoanPlan(b, state.draft.amount, state.draft.repaymentMonths, state.draft.installments, state.draft.installmentSchedule).totalRepayment;
      }
      if (sortBy === 'lowest-installment') {
        return calculateLoanPlan(a, state.draft.amount, state.draft.repaymentMonths, true, 'monthly').estimatedInstallment
          - calculateLoanPlan(b, state.draft.amount, state.draft.repaymentMonths, true, 'monthly').estimatedInstallment;
      }
      if (sortBy === 'longest-term') return b.standardMaxMonths - a.standardMaxMonths;
      if (sortBy === 'highest-amount') return b.maxAmount - a.maxAmount;
      return matchScore(b, state.draft) - matchScore(a, state.draft);
    });
  }, [amountWithinLimit, sortBy, state.draft]);

  const previewOffer = amountMatchingOffers.find((offer) => offer.id === state.selectedLoanId)
    ?? matchingOffers[0]
    ?? amountMatchingOffers[0]
    ?? LOAN_OFFERS[0];
  const previewPlan = calculateLoanPlan(
    previewOffer, state.draft.amount, state.draft.repaymentMonths,
    state.draft.installments, state.draft.installmentSchedule,
  );
  const extendedBeyondMaximum = state.draft.repaymentMonths > previewOffer.standardMaxMonths;
  const selectedOfferWithinTerms = state.draft.repaymentMonths <= previewOffer.extendedMaxMonths;
  const harvestWindow = harvestMonths(state.draft.expectedHarvestDate);

  function persistState(next: LoanApplicationState): boolean {
    if (!hasAuthorizedRole) {
      onOpenAuth();
      return false;
    }
    try {
      writeLoanApplicationState(storageKey, next);
      setState(next);
      setStorageError(false);
      return true;
    } catch {
      setStorageError(true);
      return false;
    }
  }

  function updateDraft<K extends keyof LoanApplicationDraft>(key: K, value: LoanApplicationDraft[K]) {
    if (!hasAuthorizedRole) {
      onOpenAuth();
      return;
    }
    setStepError('');
    setApplicationError('');
    setTouchedFields((fields) => ({ ...fields, [key]: true }));
    let next = { ...state, draft: { ...state.draft, [key]: value } };
    if (key === 'amount' && state.selectedLoanId) {
      const stillAvailable = LOAN_OFFERS.some((offer) => offer.id === state.selectedLoanId
        && Number(value) >= offer.minAmount && Number(value) <= offer.maxAmount
        && Number(value) <= MAX_ELIGIBLE_LIMIT && next.draft.repaymentMonths <= offer.extendedMaxMonths);
      if (!stillAvailable) {
        next = { ...next, selectedLoanId: '' };
        if (guidedStep > 2) {
          setGuidedStep(2);
          window.requestAnimationFrame(() => document.getElementById('loan-step-2')?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
        }
      }
    }
    persistState(next);
  }

  function validateLoanAmount(): boolean {
    if (!Number.isFinite(state.draft.amount) || state.draft.amount <= 0 || state.draft.amount > MAX_ELIGIBLE_LIMIT || amountMatchingOffers.length === 0) {
      setStepError(lang === 'bn' ? 'প্রদত্ত পরিমাণে কোনো প্রযোজ্য ঋণ প্রস্তাব নেই। পরিমাণ ও প্রস্তাবের সীমা যাচাই করুন।' : 'No available offer matches this amount. Check the amount against the offer ranges.');
      return false;
    }
    setStepError('');
    return true;
  }

  function viewAvailableLoans() {
    if (!hasAuthorizedRole) {
      onOpenAuth();
      return;
    }
    if (!validateLoanAmount()) return;
    if (persistState({ ...state, hasContinued: true })) moveToStep(2);
  }

  function continueToOffers() {
    viewAvailableLoans();
  }

  function moveToStep(step: 1 | 2 | 3 | 4 | 5) {
    if (!hasAuthorizedRole) {
      onOpenAuth();
      return;
    }
    if (transitionLock.current) return;
    transitionLock.current = true;
    setStepError('');
    setValidationAttempted(null);
    setGuidedStep(step);
    setTransitioning(true);
    transitionTimeout.current = window.setTimeout(() => {
      transitionLock.current = false;
      transitionTimeout.current = null;
      setTransitioning(false);
    }, 600);
    window.requestAnimationFrame(() => {
      document.getElementById(`loan-step-${step}`)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    });
  }

  const missingStep3: (keyof LoanApplicationDraft)[] = [];
  if (!state.draft.purpose) missingStep3.push('purpose');
  if (!state.draft.crop) missingStep3.push('crop');
  if (!state.draft.cropStage) missingStep3.push('cropStage');
  if (!Number.isFinite(Number(landAreaInput)) || Number(landAreaInput) < 0.001) missingStep3.push('landArea');
  if (!state.draft.landUnit) missingStep3.push('landUnit');
  if (!state.draft.expectedHarvestDate) missingStep3.push('expectedHarvestDate');
  if (!state.draft.weatherOutlook) missingStep3.push('weatherOutlook');
  if (state.draft.purpose === 'other' && !state.draft.customPurpose.trim()) missingStep3.push('customPurpose');
  const repaymentMonthsValue = Number(repaymentInput);
  const missingStep4 = [
    ...(!repaymentInput.trim() || !Number.isInteger(repaymentMonthsValue) || repaymentMonthsValue < 1 || repaymentMonthsValue > previewOffer.extendedMaxMonths ? ['repaymentMonths'] : []),
    ...(state.draft.installments && !['monthly', 'harvest-aligned'].includes(state.draft.installmentSchedule) ? ['installmentSchedule'] : []),
  ];

  function continueStep3() {
    if (!hasAuthorizedRole) {
      onOpenAuth();
      return;
    }
    setValidationAttempted(3);
    if (missingStep3.length) {
      setStepError(lang === 'bn' ? 'পরবর্তী ধাপে যেতে চিহ্নিত কৃষিতথ্যগুলো পূরণ করুন।' : 'Complete the highlighted farming details before continuing.');
      return;
    }
    setStepError('');
    setValidationAttempted(null);
    moveToStep(4);
  }

  function continueStep2() {
    if (!hasAuthorizedRole) {
      onOpenAuth();
      return;
    }
    if (!amountMatchingOffers.some((offer) => offer.id === state.selectedLoanId)) {
      setStepError(lang === 'bn' ? 'পরবর্তী ধাপে যেতে একটি ঋণ প্রস্তাব বাছুন।' : 'Select a loan offer before continuing.');
      return;
    }
    setStepError('');
    moveToStep(3);
  }

  function continueStep4() {
    if (!hasAuthorizedRole) {
      onOpenAuth();
      return;
    }
    setValidationAttempted(4);
    if (missingStep4.length) {
      setStepError(lang === 'bn' ? 'পরবর্তী ধাপে যেতে ঋণের মেয়াদ ও পরিশোধের পছন্দ নির্বাচন করুন।' : 'Choose valid loan duration and repayment options before continuing.');
      return;
    }
    setStepError('');
    setValidationAttempted(null);
    if (state.draft.repaymentMonths !== repaymentMonthsValue) {
      const next = { ...state, draft: { ...state.draft, repaymentMonths: repaymentMonthsValue } };
      if (!persistState(next)) return;
    }
    moveToStep(5);
  }

  function selectOffer(offer: LoanOffer) {
    setApplicationError('');
    setStepError('');
    persistState({ ...state, selectedLoanId: offer.id });
  }

  function toggleDemoVerification() {
    if (!hasAuthorizedRole) {
      onOpenAuth();
      return;
    }
    setNotice('');
    persistState({ ...state, demoVerified: !state.demoVerified });
  }

  function openOffer(offer: LoanOffer) {
    setApplicationError('');
    setNotice('');
    if (persistState({ ...state, selectedLoanId: offer.id })) setDetailsOffer(offer);
  }

  function submitApplication(offer: LoanOffer) {
    if (!hasAuthorizedRole) {
      onOpenAuth();
      return;
    }
    if (guidedStep !== 5) {
      setApplicationError(lang === 'bn' ? 'আবেদন পাঠানোর আগে পাঁচটি ধাপ সম্পন্ন করে সারসংক্ষেপ পর্যালোচনা করুন।' : 'Complete all five steps and review the summary before applying.');
      return;
    }
    if (!canApply) {
      setApplicationError(text.verificationError);
      return;
    }
    if (state.draft.amount < offer.minAmount
      || state.draft.amount > offer.maxAmount
      || state.draft.amount > MAX_ELIGIBLE_LIMIT
      || state.draft.repaymentMonths > offer.extendedMaxMonths) {
      setApplicationError(text.eligibilityError);
      return;
    }
    const plan = calculateLoanPlan(
      offer, state.draft.amount, state.draft.repaymentMonths,
      state.draft.installments, state.draft.installmentSchedule,
    );
    const request: LoanRequest = {
      id: `KB-LOAN-${Date.now().toString(36).toUpperCase()}`,
      profileId,
      offerId: offer.id,
      offerName: offer.name,
      providerName: offer.providerName,
      providerType: offer.providerType,
      submittedAt: new Date().toISOString(),
      status: 'submitted-demo',
      draft: { ...state.draft },
      plan,
    };
    const next: LoanApplicationState = {
      ...state,
      hasContinued: true,
      selectedLoanId: offer.id,
      requests: [request, ...state.requests].slice(0, 30),
    };
    if (!persistState(next)) return;
    setApplicationError('');
    setNotice(text.submitted);
    setDetailsOffer(null);
  }

  function handleCropChange(crop: LoanCrop) {
    setStepError('');
    setTouchedFields((fields) => ({ ...fields, crop: true }));
    const selected = cropOptions.find((option) => option.id === crop);
    const current = cropOptions.find((option) => option.id === state.draft.crop);
    const harvestDateIsCustom = touchedFields.expectedHarvestDate || state.draft.expectedHarvestDate !== expectedHarvestDate(state.draft.crop, state.draft.cropStage);
    const yieldNoteIsCustom = touchedFields.expectedYieldNote || state.draft.expectedYieldNote !== current?.yield[lang];
    persistState({
      ...state,
      draft: {
        ...state.draft,
        crop,
        expectedHarvestDate: harvestDateIsCustom ? state.draft.expectedHarvestDate : expectedHarvestDate(crop, state.draft.cropStage),
        expectedYieldNote: yieldNoteIsCustom ? state.draft.expectedYieldNote : selected?.yield[lang] ?? state.draft.expectedYieldNote,
      },
    });
  }

  function handleStageChange(cropStage: CropStage) {
    setStepError('');
    setTouchedFields((fields) => ({ ...fields, cropStage: true }));
    const harvestDateIsCustom = touchedFields.expectedHarvestDate || state.draft.expectedHarvestDate !== expectedHarvestDate(state.draft.crop, state.draft.cropStage);
    persistState({
      ...state,
      draft: {
        ...state.draft,
        cropStage,
        expectedHarvestDate: harvestDateIsCustom ? state.draft.expectedHarvestDate : expectedHarvestDate(state.draft.crop, cropStage),
      },
    });
  }

  const locale = lang === 'bn' ? 'bn-BD' : 'en-US';
  const requestDate = (value: string) => new Date(value).toLocaleDateString(locale, { dateStyle: 'medium' });
  const purposeLabel = (purpose: LoanPurpose) => ({
    'seeds-inputs': text.seeds,
    'fertilizer-soil': text.fertilizer,
    'crop-protection': text.protection,
    'irrigation-equipment': text.irrigation,
    'harvest-postharvest': text.harvest,
    other: text.other,
  })[purpose];
  const cropName = (crop: LoanCrop) => cropOptions.find((option) => option.id === crop)?.[lang] ?? crop;
  const stageLabel = (stage: CropStage) => {
    const key = stages.find((option) => option.id === stage)?.key ?? 'vegetative';
    return text[key];
  };
  const landUnitLabel = (unit: LoanLandUnit) => ({
    decimal: text.decimal, katha: text.katha, bigha: text.bigha, acre: text.acre,
  })[unit];
  const weatherLabel = (outlook: WeatherOutlook) => ({
    favorable: text.favorable, 'heat-risk': text.heatRisk, 'flood-risk': text.floodRisk, 'dry-spell': text.drySpell,
  })[outlook];

  return <div className={`space-y-6 animate-float-in ${transitioning ? 'guided-transitioning' : ''}`}>
    <SectionTitle
      eyebrow={text.eyebrow}
      title={text.title}
      subtitle={text.subtitle}
      action={<SmallTag tone="amber"><LockKeyhole size={12} />{text.verifyRequired}</SmallTag>}
    />

    {storageError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs leading-5 text-rose-800">{text.storageError}</p>}

    <GuidedProgress current={guidedStep} lang={lang} />

    <section id="loan-step-1" className={`guided-stage overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-soft ${guidedStep === 1 ? 'guided-stage-active' : ''}`}>
      <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-4">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><Wallet size={19} /></span>
          <div className="min-w-0 flex-1">
            <h3 className="font-extrabold text-slate-900">{text.step1}</h3>
            <p className="mt-1 text-xs leading-5 text-slate-500">{text.amountHint}</p>
          </div>
        </div>
      </div>
      <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[1.05fr_.95fr]">
        <div className="space-y-3">
          <label className="block">
            <span className="mb-1.5 block text-xs font-extrabold text-slate-700">{text.amount}</span>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-extrabold text-emerald-800">৳</span>
              <input
                type="number" min="0" max={MAX_ELIGIBLE_LIMIT} step="500"
                value={state.draft.amount || ''}
                onChange={(event) => updateDraft('amount', Math.max(0, Number(event.target.value) || 0))}
                aria-invalid={state.draft.amount > 0 && amountMatchingOffers.length === 0}
                className={`w-full rounded-xl border bg-white py-3 pl-9 pr-3 text-lg font-extrabold text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 ${state.draft.amount > 0 && amountMatchingOffers.length === 0 ? 'border-amber-300' : 'border-slate-200'}`}
                placeholder="25,000"
              />
            </div>
          </label>
          <div className="flex flex-wrap gap-2" aria-label="Loan amount presets">
            {[10_000, 25_000, 50_000, 100_000].map((amount) => <button key={amount} type="button" onClick={() => updateDraft('amount', amount)} className={`rounded-full border px-3 py-1.5 text-xs font-extrabold transition ${state.draft.amount === amount ? 'border-emerald-700 bg-emerald-50 text-emerald-900' : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300'}`}>{formatMoney(amount, lang)}</button>)}
          </div>
          {stepError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{stepError}</p>}
          <div className="mt-5 border-t border-slate-100 pt-4">
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={viewAvailableLoans}
                disabled={!amountMatchingOffers.length || transitioning}
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border border-emerald-800 bg-emerald-800 px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:border-emerald-900 hover:bg-emerald-900 focus:outline-none focus:ring-4 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-300"
              >
                {text.viewLoans}<ArrowDown size={17} />
              </button>
              <button
                type="button"
                onClick={continueToOffers}
                disabled={!amountMatchingOffers.length || transitioning}
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border border-emerald-800 bg-white px-4 py-3 text-sm font-extrabold text-emerald-900 shadow-sm transition hover:bg-emerald-50 focus:outline-none focus:ring-4 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-100 disabled:text-slate-400"
              >
                {text.proceed}<ArrowDown size={17} />
              </button>
            </div>
          </div>
        </div>

        <div className={`rounded-2xl border p-4 transition-colors ${canApply ? 'border-emerald-200 bg-emerald-50/70' : 'border-amber-200 bg-amber-50/70'}`}>
          <div className="flex items-start gap-3">
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${canApply ? 'bg-white text-emerald-800' : 'bg-white text-amber-800'}`}>{canApply ? <ShieldCheck size={18} /> : <LockKeyhole size={18} />}</span>
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-extrabold ${canApply ? 'text-emerald-950' : 'text-amber-950'}`}>{canApply ? text.verified : text.verifyRequired}</p>
              <p className={`mt-1 text-xs leading-5 ${canApply ? 'text-emerald-900/80' : 'text-amber-950/80'}`}>{canApply ? text.verifiedNote : text.verifyHint}</p>
              {!hasAuthorizedRole && <p className="mt-2 text-xs font-bold text-amber-900">{text.lock}</p>}
              <button type="button" onClick={toggleDemoVerification} className={`mt-3 inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold transition ${hasAuthorizedRole ? 'bg-emerald-800 text-white hover:bg-emerald-900' : 'border border-amber-300 bg-white text-amber-900 hover:bg-amber-100'}`}>
                {hasAuthorizedRole ? <BadgeCheck size={14} /> : <LockKeyhole size={14} />}{hasAuthorizedRole ? (canApply ? text.resetVerify : text.verifyAction) : text.signIn}
              </button>
              <p className="mt-2 text-[10px] leading-4 text-slate-500">{text.verifiedProfile}: {currentUser?.fullName ?? (lang === 'bn' ? 'অতিথি' : 'Guest')}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <div
      id="loan-next-section"
      aria-hidden={!state.hasContinued}
      className={`overflow-hidden transition-[max-height,opacity,transform] duration-500 ease-out ${state.hasContinued ? 'max-h-[50000px] translate-y-0 opacity-100' : 'max-h-0 -translate-y-2 opacity-0'}`}
    >
      {state.hasContinued && <div className="space-y-6 pt-1">
        <div className="grid gap-5 xl:grid-cols-[.9fr_1.1fr]">
          <section id="loan-step-2" className={`guided-stage rounded-3xl border border-slate-100 bg-white p-4 shadow-soft sm:p-5 ${guidedStep === 2 ? 'guided-stage-active' : ''}`}>
            <div className="flex items-start gap-3">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${amountMatchingOffers.length ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
                {amountMatchingOffers.length ? <CheckCircle2 size={19} /> : <AlertTriangle size={19} />}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-extrabold text-slate-900">{amountMatchingOffers.length ? text.available : text.unavailable}</h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">{text.maxEligible}: <strong className="text-slate-800">{formatMoney(MAX_ELIGIBLE_LIMIT, lang)}</strong> · {text.pool}: <strong className="text-slate-800">{formatMoney(TOTAL_AVAILABLE_POOL, lang)}</strong></p>
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-slate-50 p-3">
              <div className="flex items-center justify-between gap-3 text-xs"><span className="font-bold text-slate-600">{text.matching}</span><SmallTag tone="slate">{text.standardTerm}: {previewOffer.standardMaxMonths} {text.month}</SmallTag></div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <SummaryCell label={text.principal} value={formatMoney(previewPlan.principal, lang)} />
                <SummaryCell label={text.interest} value={formatMoney(previewPlan.interestCharge, lang)} />
                <SummaryCell label={text.extensionFee} value={formatMoney(previewPlan.extensionCharge, lang)} />
                <SummaryCell label={text.confirmationFee} value={formatMoney(previewPlan.confirmationCharge, lang)} />
                <SummaryCell label={text.installmentFee} value={formatMoney(previewPlan.installmentCharge, lang)} />
                <SummaryCell label={text.totalRepayment} value={formatMoney(previewPlan.totalRepayment, lang)} highlight />
                <SummaryCell label={state.draft.installments ? (state.draft.installmentSchedule === 'monthly' ? text.monthly : text.atHarvest) : text.atMaturity} value={formatMoney(previewPlan.estimatedInstallment, lang)} highlight />
              </div>
            </div>
          <label className="mt-4 block"><span className="mb-1.5 block text-xs font-extrabold text-slate-700">{lang === 'bn' ? 'ঋণের ধরন / প্যাকেজ বাছুন' : 'Select a loan type / package'}</span><select value={amountMatchingOffers.some((offer) => offer.id === state.selectedLoanId) ? state.selectedLoanId : ''} onChange={(event) => { const offer = amountMatchingOffers.find((item) => item.id === event.target.value); if (offer) selectOffer(offer); }} aria-invalid={guidedStep === 2 && !amountMatchingOffers.some((offer) => offer.id === state.selectedLoanId)} className={`w-full rounded-xl border bg-white px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-emerald-500 ${guidedStep === 2 && !amountMatchingOffers.some((offer) => offer.id === state.selectedLoanId) ? 'border-amber-300' : 'border-slate-200'}`}><option value="">{lang === 'bn' ? 'একটি প্রযোজ্য প্রস্তাব নির্বাচন করুন' : 'Choose a matching offer'}</option>{amountMatchingOffers.map((offer) => <option key={offer.id} value={offer.id}>{offer.name} · {formatMoney(offer.minAmount, lang)}–{formatMoney(offer.maxAmount, lang)}</option>)}</select></label>
            {amountMatchingOffers.some((offer) => offer.id === state.selectedLoanId) && <p className="mt-2 text-[10px] leading-4 text-emerald-800">{lang === 'bn' ? 'নির্বাচিত প্রস্তাব' : 'Selected offer'}: {previewOffer.name} · {previewOffer.annualInterestPercent}% {lang === 'bn' ? 'বার্ষিক নমুনা সুদ' : 'illustrative annual interest'}</p>}
            {guidedStep === 2 && <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3"><button type="button" onClick={() => moveToStep(1)} disabled={transitioning} className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 disabled:opacity-50"><ArrowLeft size={14} />{lang === 'bn' ? 'পরিমাণ সম্পাদনা' : 'Edit amount'}</button><button type="button" onClick={continueStep2} disabled={!amountMatchingOffers.some((offer) => offer.id === state.selectedLoanId) || transitioning} className="guided-next inline-flex items-center gap-2 rounded-full bg-emerald-800 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-slate-300">{lang === 'bn' ? 'কৃষিতথ্যে এগিয়ে যান' : 'Continue to farm details'}<ArrowRight className="hidden sm:block" size={15} /><ArrowDown className="sm:hidden" size={15} /></button></div>}
            {guidedStep === 2 && stepError && <p role="alert" className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{stepError}</p>}
            {extendedBeyondMaximum && <p role="alert" className="mt-3 flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-950"><AlertTriangle size={15} className="mt-0.5 shrink-0" />{text.extendedText(previewPlan.extensionMonths, formatMoney(previewPlan.extensionCharge, lang))}</p>}
            {!selectedOfferWithinTerms && <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-bold text-rose-800">{text.extensionUnavailable}</p>}
          </section>

    <div id="loan-step-3" hidden={guidedStep < 3} className={`guided-hidden guided-stage space-y-5 rounded-2xl p-1 ${guidedStep === 3 ? 'guided-stage-active' : ''}`}>
            {guidedStep === 3 && <button type="button" onClick={() => moveToStep(2)} disabled={transitioning} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-slate-500 hover:bg-slate-50 disabled:opacity-50"><ArrowLeft size={14} />{lang === 'bn' ? 'ঋণের প্রস্তাব সম্পাদনা' : 'Edit loan offer'}</button>}
            <Card className="p-4 sm:p-5">
              <div className="mb-4 flex items-center gap-2"><HandCoins size={18} className="text-emerald-700" /><h3 className="text-sm font-extrabold text-slate-900">{text.purpose}</h3></div>
              <label className="block">
                <span className="sr-only">{text.purpose}</span>
                <select value={state.draft.purpose} onChange={(event) => updateDraft('purpose', event.target.value as LoanPurpose)} aria-invalid={validationAttempted === 3 && missingStep3.includes('purpose')} className={`w-full rounded-xl border bg-white px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-emerald-500 ${validationAttempted === 3 && missingStep3.includes('purpose') ? 'border-rose-300' : 'border-slate-200'}`}>
                  <option value="seeds-inputs">{text.seeds}</option><option value="fertilizer-soil">{text.fertilizer}</option><option value="crop-protection">{text.protection}</option><option value="irrigation-equipment">{text.irrigation}</option><option value="harvest-postharvest">{text.harvest}</option><option value="other">{text.other}</option>
                </select>
              </label>
              {state.draft.purpose === 'other' && <label className="mt-3 block"><span className="mb-1 block text-xs font-bold text-slate-600">{text.customPurpose}</span><input value={state.draft.customPurpose} onChange={(event) => updateDraft('customPurpose', event.target.value)} aria-invalid={validationAttempted === 3 && missingStep3.includes('customPurpose')} className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-emerald-500 ${validationAttempted === 3 && missingStep3.includes('customPurpose') ? 'border-rose-300' : 'border-slate-200'}`} maxLength={120} /></label>}
            </Card>

            <Card className="p-4 sm:p-5">
              <div className="mb-4 flex items-start gap-2">
                <Sprout size={18} className="mt-0.5 shrink-0 text-emerald-700" />
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-slate-900">{text.cropInfo}</h3>
                  <p className="mt-1 text-[10px] leading-4 text-slate-500">{text.weatherNote}</p>
                  <p className="mt-1 text-[10px] leading-4 text-emerald-800">{lang === 'bn' ? 'পরবর্তী ধাপে যেতে উদ্দেশ্য, ফসল, পর্যায়, জমির পরিমাণ ও একক, সংগ্রহের তারিখ এবং আবহাওয়া নির্বাচন বা সম্পাদনা করুন।' : 'To continue, choose or edit the purpose, crop, stage, land area and unit, harvest date, and weather outlook.'}</p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label={text.crop}>
                  <select value={state.draft.crop} onChange={(event) => handleCropChange(event.target.value as LoanCrop)} aria-invalid={validationAttempted === 3 && missingStep3.includes('crop')} className={`${inputClass} min-w-0 ${validationAttempted === 3 && missingStep3.includes('crop') ? 'border-rose-300' : ''}`}>
                    {cropOptions.map((crop) => <option key={crop.id} value={crop.id}>{crop[lang]}</option>)}
                  </select>
                </Field>
                <Field label={text.stage}>
                  <select value={state.draft.cropStage} onChange={(event) => handleStageChange(event.target.value as CropStage)} aria-invalid={validationAttempted === 3 && missingStep3.includes('cropStage')} className={`${inputClass} min-w-0 ${validationAttempted === 3 && missingStep3.includes('cropStage') ? 'border-rose-300' : ''}`}>
                    {stages.map((stage) => <option key={stage.id} value={stage.id}>{text[stage.key]}</option>)}
                  </select>
                </Field>
                <Field label={text.land}>
                  <div className="grid grid-cols-[minmax(78px,.75fr)_minmax(140px,1.25fr)] gap-2">
                    <input
                      type="number"
                      min="0.001"
                      step="0.001"
                      value={landAreaInput}
                      onChange={(event) => {
                        const value = event.target.value;
                        setLandAreaInput(value);
                        setTouchedFields((fields) => ({ ...fields, landArea: true }));
                        if (value && Number.isFinite(Number(value)) && Number(value) > 0) updateDraft('landArea', Number(value));
                        else setStepError('');
                      }}
                      aria-invalid={validationAttempted === 3 && missingStep3.includes('landArea')}
                      className={`${inputClass} min-w-0 ${validationAttempted === 3 && missingStep3.includes('landArea') ? 'border-rose-300' : ''}`}
                      aria-label={text.land}
                    />
                    <select
                      aria-label={text.unit}
                      value={state.draft.landUnit}
                      onChange={(event) => updateDraft('landUnit', event.target.value as LoanLandUnit)}
                      aria-invalid={validationAttempted === 3 && missingStep3.includes('landUnit')}
                      className={`${inputClass} min-w-0 px-2 ${validationAttempted === 3 && missingStep3.includes('landUnit') ? 'border-rose-300' : ''}`}
                    >
                      {(['decimal', 'katha', 'bigha', 'acre'] as const).map((unit) => <option key={unit} value={unit}>{landUnitLabel(unit)}</option>)}
                    </select>
                  </div>
                </Field>
                <Field label={text.harvestDate}>
                  <input type="date" value={state.draft.expectedHarvestDate} onChange={(event) => updateDraft('expectedHarvestDate', event.target.value)} aria-invalid={validationAttempted === 3 && missingStep3.includes('expectedHarvestDate')} className={`${inputClass} min-w-0 ${validationAttempted === 3 && missingStep3.includes('expectedHarvestDate') ? 'border-rose-300' : ''}`} />
                </Field>
                <Field label={text.weather}>
                  <select value={state.draft.weatherOutlook} onChange={(event) => updateDraft('weatherOutlook', event.target.value as WeatherOutlook)} aria-invalid={validationAttempted === 3 && missingStep3.includes('weatherOutlook')} className={`${inputClass} min-w-0 ${validationAttempted === 3 && missingStep3.includes('weatherOutlook') ? 'border-rose-300' : ''}`}>
                    {(['favorable', 'heat-risk', 'flood-risk', 'dry-spell'] as const).map((item) => <option key={item} value={item}>{weatherLabel(item)}</option>)}
                  </select>
                </Field>
                <div className="min-w-0 rounded-xl border border-sky-100 bg-sky-50/70 p-3">
                  <p className="text-[10px] font-extrabold uppercase tracking-wide text-sky-800">{text.harvestIn}</p>
                  <p className="mt-1 text-sm font-extrabold leading-5 text-sky-950">
                    {harvestWindow} {text.monthShort} · {weatherLabel(state.draft.weatherOutlook)}
                  </p>
                  <p className="mt-1 text-[10px] leading-4 text-sky-900/70">{stageLabel(state.draft.cropStage)} · {cropName(state.draft.crop)}</p>
                </div>
                <div className="sm:col-span-2">
                  <Field label={text.yieldNote}>
                    <textarea value={state.draft.expectedYieldNote} onChange={(event) => updateDraft('expectedYieldNote', event.target.value)} rows={2} maxLength={240} className={`${inputClass} min-h-[68px] resize-y`} />
                  </Field>
                </div>
              </div>
            </Card>
          </div>
        </div>

        <div hidden={guidedStep < 3} className="guided-hidden flex flex-wrap items-center justify-between gap-2">
          {validationAttempted === 3 && stepError && <p role="alert" className="w-full rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{stepError}</p>}
          <button type="button" onClick={() => moveToStep(2)} disabled={transitioning} className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 disabled:opacity-50"><ArrowLeft size={14} />{lang === 'bn' ? 'পেছনে যান' : 'Back to offer'}</button>
          <button type="button" onClick={continueStep3} disabled={transitioning} aria-disabled={missingStep3.length > 0} className={`guided-next inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-extrabold transition ${missingStep3.length ? 'bg-slate-300 text-slate-600' : 'bg-emerald-800 text-white hover:bg-emerald-900'}`}>{lang === 'bn' ? 'পরিশোধের ধাপে যান' : 'Continue to repayment'}<ArrowDown size={17} /></button>
        </div>

        <section id="loan-step-4" className={`guided-hidden guided-stage rounded-3xl border border-slate-100 bg-white p-4 shadow-soft sm:p-5 ${guidedStep === 4 ? 'guided-stage-active' : ''}`} hidden={guidedStep < 4}>
          <div className="mb-4 flex items-start gap-2"><CalendarDays size={18} className="mt-0.5 text-emerald-700" /><div><h3 className="text-sm font-extrabold text-slate-900">{text.repayment}</h3><p className="mt-1 text-[10px] leading-4 text-slate-500">{text.extensionPolicy}</p><p className="mt-1 text-[10px] leading-4 text-emerald-800">{lang === 'bn' ? 'মেয়াদ লিখুন এবং কিস্তির পছন্দ নির্বাচন করুন; কিস্তি চালু থাকলে সময়সূচিও বাছুন।' : 'Enter the duration and choose whether to use installments; select a schedule when installments are on.'}</p></div></div>
          <div className="grid gap-4 lg:grid-cols-[.8fr_1.2fr]">
            <div className="space-y-3">
              <Field label={`${text.repaymentMonths} · ${text.standardMax}: ${previewOffer.standardMaxMonths} ${text.month}`}>
                <input type="number" min="1" max={previewOffer.extendedMaxMonths} step="1" value={repaymentInput} onChange={(event) => {
                  const value = event.target.value;
                  setRepaymentInput(value);
                  setTouchedFields((fields) => ({ ...fields, repaymentMonths: true }));
                  if (value && Number.isFinite(Number(value))) updateDraft('repaymentMonths', Math.max(1, Math.min(36, Number(value))));
                  else setStepError('');
                }} aria-invalid={validationAttempted === 4 && missingStep4.includes('repaymentMonths')} className={`${inputClass} ${validationAttempted === 4 && missingStep4.includes('repaymentMonths') ? 'border-rose-300' : ''}`} />
              </Field>
              {extendedBeyondMaximum && <p role="alert" className="flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-950"><AlertTriangle size={15} className="mt-0.5 shrink-0" />{text.extendedText(previewPlan.extensionMonths, formatMoney(previewPlan.extensionCharge, lang))}</p>}
              {!selectedOfferWithinTerms && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-bold text-rose-800">{text.extensionUnavailable}</p>}
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className={`inline-flex cursor-pointer items-center gap-2 text-sm font-extrabold text-slate-800 ${validationAttempted === 4 && missingStep4.includes('installments') ? 'rounded-lg outline outline-1 outline-rose-300' : ''}`}><input type="checkbox" checked={state.draft.installments} onChange={(event) => updateDraft('installments', event.target.checked)} aria-invalid={validationAttempted === 4 && missingStep4.includes('installments')} className="h-4 w-4 accent-emerald-700" />{text.installments}</label>
                <SmallTag tone="green"><CircleDollarSign size={12} />{text.installmentNoFee}</SmallTag>
              </div>
              {state.draft.installments ? <fieldset className="mt-3 flex flex-wrap gap-2"><legend className="sr-only">{text.installmentSchedule}</legend>
                {(['monthly', 'harvest-aligned'] as const).map((schedule: InstallmentSchedule) => <label key={schedule} className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold ${validationAttempted === 4 && missingStep4.includes('installmentSchedule') ? 'border-rose-300' : state.draft.installmentSchedule === schedule ? 'border-emerald-300 bg-white text-emerald-900' : 'border-slate-200 bg-white text-slate-600'}`}><input type="radio" name="loan-installment-schedule" checked={state.draft.installmentSchedule === schedule} onChange={() => updateDraft('installmentSchedule', schedule)} aria-invalid={validationAttempted === 4 && missingStep4.includes('installmentSchedule')} />{schedule === 'monthly' ? text.monthlyPlan : text.harvestPlan}</label>)}
              </fieldset> : <p className="mt-3 text-xs text-slate-500">{text.planDisabled}</p>}
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <SummaryCell label={text.principal} value={formatMoney(previewPlan.principal, lang)} />
                <SummaryCell label={text.installmentFee} value={formatMoney(previewPlan.installmentCharge, lang)} />
                <SummaryCell label={text.extensionFee} value={formatMoney(previewPlan.extensionCharge, lang)} />
                <SummaryCell label={text.confirmationFee} value={formatMoney(previewPlan.confirmationCharge, lang)} />
                <SummaryCell label={text.totalRepayment} value={formatMoney(previewPlan.totalRepayment, lang)} highlight />
                <SummaryCell label={state.draft.installments ? (state.draft.installmentSchedule === 'monthly' ? text.monthly : text.atHarvest) : text.atMaturity} value={formatMoney(previewPlan.estimatedInstallment, lang)} highlight />
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-[10px] leading-4 text-emerald-800"><CheckCircle2 size={12} />{text.savings}</p>
            </div>
          </div>
        </section>

        {guidedStep >= 4 && <div className="flex flex-wrap items-center justify-between gap-2">
          {validationAttempted === 4 && stepError && <p role="alert" className="w-full rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">{stepError}</p>}
          <button type="button" onClick={() => moveToStep(3)} disabled={transitioning} className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 disabled:opacity-50"><ArrowLeft size={14} />{lang === 'bn' ? 'কৃষিতথ্য সম্পাদনা' : 'Edit farm details'}</button>
          {guidedStep === 4 && <button type="button" onClick={continueStep4} disabled={transitioning} className={`guided-next inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-extrabold transition ${missingStep4.length ? 'guided-next-invalid bg-slate-300 text-slate-600' : 'bg-emerald-800 text-white hover:bg-emerald-900'}`}>{lang === 'bn' ? 'চূড়ান্ত হিসাব দেখুন' : 'Review final summary'}<ArrowDown size={17} /></button>}
        </div>}

        {guidedStep >= 5 && <section id="loan-step-5" className={`guided-stage rounded-3xl border border-slate-100 bg-white p-4 shadow-soft sm:p-5 ${guidedStep === 5 ? 'guided-stage-active' : ''}`}>
          <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-emerald-700">{lang === 'bn' ? 'চূড়ান্ত পর্যালোচনা' : 'Final review'}</p><h3 className="mt-1 text-lg font-extrabold text-slate-900">{lang === 'bn' ? 'আপনার ঋণের সারসংক্ষেপ' : 'Your loan summary'}</h3></div><button type="button" onClick={() => moveToStep(4)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-slate-500 hover:bg-slate-50"><ArrowLeft size={14} />{lang === 'bn' ? 'পরিশোধ সম্পাদনা' : 'Edit repayment'}</button></div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            <SummaryCell label={text.principal} value={formatMoney(previewPlan.principal, lang)} />
            <SummaryCell label={lang === 'bn' ? 'নির্বাচিত ঋণ প্যাকেজ' : 'Selected loan package'} value={previewOffer.name} />
            <SummaryCell label={text.provider} value={previewOffer.providerName} />
            <SummaryCell label={text.purpose} value={purposeLabel(state.draft.purpose)} />
            {state.draft.purpose === 'other' && state.draft.customPurpose.trim() && <SummaryCell label={text.customPurpose} value={state.draft.customPurpose} />}
            <SummaryCell label={text.crop} value={cropName(state.draft.crop)} />
            <SummaryCell label={text.stage} value={stageLabel(state.draft.cropStage)} />
            <SummaryCell label={text.land} value={`${state.draft.landArea} ${landUnitLabel(state.draft.landUnit)}`} />
            <SummaryCell label={text.harvestDate} value={requestDate(state.draft.expectedHarvestDate)} />
            <SummaryCell label={text.weather} value={weatherLabel(state.draft.weatherOutlook)} />
            {state.draft.expectedYieldNote.trim() && <SummaryCell label={text.yieldNote} value={state.draft.expectedYieldNote} />}
            <SummaryCell label={`${text.interest} · ${previewOffer.annualInterestPercent}%`} value={formatMoney(previewPlan.interestCharge, lang)} />
            <SummaryCell label={text.repaymentMonths} value={`${state.draft.repaymentMonths} ${text.month}`} />
            <SummaryCell label={text.installmentSchedule} value={state.draft.installments ? (state.draft.installmentSchedule === 'monthly' ? text.monthlyPlan : text.harvestPlan) : text.planDisabled} />
            <SummaryCell label={text.extensionFee} value={formatMoney(previewPlan.extensionCharge, lang)} />
            <SummaryCell label={text.confirmationFee} value={formatMoney(previewPlan.confirmationCharge, lang)} />
            <SummaryCell label={text.installmentFee} value={formatMoney(previewPlan.installmentCharge, lang)} />
            <SummaryCell label={state.draft.installments ? (state.draft.installmentSchedule === 'monthly' ? text.monthly : text.atHarvest) : text.atMaturity} value={`${formatMoney(previewPlan.estimatedInstallment, lang)} · ${previewPlan.installmentCount} ${lang === 'bn' ? 'কিস্তি' : 'payment(s)'}`} />
            <SummaryCell label={text.totalRepayment} value={formatMoney(previewPlan.totalRepayment, lang)} highlight />
          </div>
          <p className="mt-3 text-[10px] leading-4 text-slate-500">{lang === 'bn' ? 'সব হিসাব বিদ্যমান ডেমো ক্যালকুলেটর থেকে এসেছে; এটি ঋণ অনুমোদন বা অর্থ বিতরণের নিশ্চয়তা নয়।' : 'Figures come from the existing demo calculator and do not represent approval or disbursement.'}</p>
          {guidedStep === 5 && <button type="button" onClick={() => openOffer(previewOffer)} className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-800 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-emerald-900"><FileCheck2 size={17} />{lang === 'bn' ? 'আবেদন পর্যালোচনা করুন' : 'Review application'}</button>}
        </section>}

        <section hidden={guidedStep < 5} className="guided-hidden space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0"><h3 className="text-lg font-extrabold text-slate-900">{text.suggestions}</h3><p className="mt-1 text-xs leading-5 text-slate-500">{text.suggestionHint}</p></div>
            <label className="flex w-full shrink-0 items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-600 sm:w-auto sm:border-0 sm:bg-transparent sm:p-0"><span>{text.sort}</span><select value={sortBy} onChange={(event) => setSortBy(event.target.value as SortBy)} className="min-w-0 max-w-[220px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 outline-none focus:border-emerald-500">
              <option value="recommended">{text.recommended}</option><option value="lowest-cost">{text.lowestCost}</option><option value="lowest-installment">{text.lowestInstallment}</option><option value="longest-term">{text.longestTerm}</option><option value="highest-amount">{text.highestAmount}</option>
            </select></label>
          </div>
          {matchingOffers.length === 0 ? <Card className="border-dashed p-6 text-center text-sm text-slate-500">{text.noOffers}</Card> : <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {matchingOffers.map((offer) => {
              const plan = calculateLoanPlan(offer, state.draft.amount, state.draft.repaymentMonths, state.draft.installments, state.draft.installmentSchedule);
              const purposeMatches = offer.purposes.includes(state.draft.purpose);
              return <Card key={offer.id} className={`flex flex-col p-4 transition ${state.selectedLoanId === offer.id ? 'border-emerald-300 ring-2 ring-emerald-100' : ''}`}>
                <div className="flex items-start justify-between gap-2"><h4 className="text-sm font-extrabold leading-5 text-slate-900">{offer.name}</h4><SmallTag tone={offer.providerType === 'bank' ? 'blue' : 'green'}><BadgeCheck size={11} />{offer.providerType === 'bank' ? text.bank : text.ngo}</SmallTag></div>
                <div className="mt-4 grid gap-2">
                  <CardValue label={text.availableAmount} value={`${formatMoney(offer.minAmount, lang)} – ${formatMoney(offer.maxAmount, lang)}`} />
                  <CardValue label={text.standardMax} value={`${offer.standardMaxMonths} ${text.month}`} />
                  <CardValue label={text.estimatedInstallment} value={`${formatMoney(plan.estimatedInstallment, lang)} / ${text.month}`} />
                </div>
                <div className="mt-auto grid grid-cols-1 gap-2.5 border-t border-slate-100 pt-4 sm:grid-cols-2">
                  <button type="button" onClick={() => openOffer(offer)} className="min-h-10 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-extrabold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50">{text.viewDetails}</button>
                  <button type="button" onClick={() => openOffer(offer)} disabled={!canApply || state.draft.repaymentMonths > offer.extendedMaxMonths} className="min-h-10 rounded-xl border border-emerald-800 bg-emerald-800 px-3 py-2.5 text-xs font-extrabold text-white transition hover:border-emerald-900 hover:bg-emerald-900 disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-300">{text.selectApply}</button>
                </div>
                {!purposeMatches && <span className="sr-only">{text.purposeNoMatch}</span>}
              </Card>;
            })}
          </div>}
        </section>

        {notice && <p role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-900"><CheckCircle2 size={15} />{notice}</p>}
        {state.requests.length > 0 && <Card className="p-4 sm:p-5">
          <div className="flex items-center gap-2"><FileCheck2 size={18} className="text-emerald-700" /><h3 className="font-extrabold text-slate-900">{text.submittedTitle}</h3><SmallTag tone="slate">{state.requests.length}</SmallTag></div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {state.requests.map((request) => <RequestCard key={request.id} request={request} text={text} lang={lang} dateText={requestDate} />)}
          </div>
        </Card>}
      </div>}
    </div>

    <LiveLoanSuggestions lang={lang} draft={state.draft} selectedLoanId={state.selectedLoanId} onSelect={selectOffer} />

    <Card className="border-amber-100 bg-amber-50/70 p-4 sm:p-5">
      <div className="flex items-start gap-3"><AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-800" /><div><h3 className="text-sm font-extrabold text-amber-950">{lang === 'bn' ? 'ঋণ ও যাচাইকরণ সংক্রান্ত গুরুত্বপূর্ণ নোট' : 'Important loan and verification notice'}</h3><p className="mt-1 text-xs leading-5 text-amber-950/85">{text.disclaimer}</p></div></div>
    </Card>

    <Modal open={!!detailsOffer} onClose={() => setDetailsOffer(null)} ariaLabel={text.details} size="max-w-3xl">
      {detailsOffer && <LoanDetails
        offer={detailsOffer}
        draft={state.draft}
        plan={calculateLoanPlan(detailsOffer, state.draft.amount, state.draft.repaymentMonths, state.draft.installments, state.draft.installmentSchedule)}
        eligible={state.draft.amount >= detailsOffer.minAmount && state.draft.amount <= detailsOffer.maxAmount && state.draft.repaymentMonths <= detailsOffer.extendedMaxMonths && state.draft.amount <= MAX_ELIGIBLE_LIMIT}
        canApply={canApply && guidedStep === 5}
        text={text}
        lang={lang}
        purposeLabel={purposeLabel(state.draft.purpose)}
        cropName={cropName(state.draft.crop)}
        cropStageLabel={stageLabel(state.draft.cropStage)}
        landUnitLabel={landUnitLabel(state.draft.landUnit)}
        harvestDateText={requestDate(state.draft.expectedHarvestDate)}
        weatherLabel={weatherLabel(state.draft.weatherOutlook)}
        supportedCropsText={detailsOffer.supportedCrops.map(cropName).join(', ')}
        formatMoney={(value) => formatMoney(value, lang)}
        onClose={() => setDetailsOffer(null)}
        onApply={() => submitApplication(detailsOffer)}
        error={applicationError}
      />}
    </Modal>
  </div>;
}

function LiveLoanSuggestions({ lang, draft, selectedLoanId, onSelect }: {
  lang: Language;
  draft: LoanApplicationDraft;
  selectedLoanId: string;
  onSelect: (offer: LoanOffer) => void;
}) {
  const text = copy[lang];
  const firstAmountRender = useRef(true);
  const [refreshing, setRefreshing] = useState(false);
  const offers = useMemo(() => {
    if (draft.amount <= 0 || draft.amount > MAX_ELIGIBLE_LIMIT) return [];
    return LOAN_OFFERS
      .filter((offer) => draft.amount >= offer.minAmount
        && draft.amount <= offer.maxAmount
        && draft.repaymentMonths <= offer.extendedMaxMonths)
      .sort((a, b) => matchScore(b, draft) - matchScore(a, draft));
  }, [draft]);

  useEffect(() => {
    if (firstAmountRender.current) {
      firstAmountRender.current = false;
      return;
    }
    setRefreshing(true);
    const frame = window.requestAnimationFrame(() => setRefreshing(false));
    return () => window.cancelAnimationFrame(frame);
  }, [draft.amount]);

  const repeatCount = offers.length ? Math.max(1, Math.ceil(6 / offers.length)) : 0;
  const duration = offers.length ? `${(repeatCount * offers.length * 284 / 36).toFixed(1)}s` : undefined;
  const paymentLabel = draft.installments
    ? (draft.installmentSchedule === 'monthly' ? (lang === 'bn' ? 'আনুমানিক মাসিক কিস্তি' : 'Estimated monthly installment') : (lang === 'bn' ? 'আনুমানিক ফসল-সংযুক্ত কিস্তি' : 'Estimated harvest-aligned installment'))
    : (lang === 'bn' ? 'মেয়াদপূর্তিতে আনুমানিক পরিশোধ' : 'Estimated maturity payment');

  const renderOffer = (offer: LoanOffer, index: number, copyIndex: number, groupIndex: number) => {
    const selected = selectedLoanId === offer.id;
    const recommended = index === 0;
    const plan = calculateLoanPlan(offer, draft.amount, draft.repaymentMonths, draft.installments, draft.installmentSchedule);
    const purposeMatches = offer.purposes.includes(draft.purpose);
    const cropSupported = offer.supportedCrops.includes(draft.crop);
    const originalCard = groupIndex === 0 && copyIndex === 0;
    return <button
      key={`${groupIndex}-${copyIndex}-${offer.id}`}
      type="button"
      tabIndex={originalCard ? 0 : -1}
      onClick={() => onSelect(offer)}
      aria-pressed={selected}
      className={`loan-carousel-card flex w-[260px] shrink-0 flex-col rounded-2xl border bg-white p-4 text-left transition hover:border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 sm:w-[280px] ${selected ? 'border-emerald-500 ring-2 ring-emerald-100' : recommended ? 'border-emerald-300 shadow-[0_0_0_2px_rgba(16,185,129,.08)]' : 'border-slate-100'}`}
    >
      <div className="flex items-start justify-between gap-2"><span className="text-sm font-extrabold leading-5 text-slate-900">{offer.name}</span>{selected ? <SmallTag tone="green">{lang === 'bn' ? 'নির্বাচিত' : 'Selected'}</SmallTag> : recommended && <SmallTag tone="green">{lang === 'bn' ? 'সুপারিশ' : 'Recommended'}</SmallTag>}</div>
      <p className="mt-2 text-[11px] font-bold text-slate-600">{lang === 'bn' ? 'পরিমাণের সীমা' : 'Available amount'}: {formatMoney(offer.minAmount, lang)}–{formatMoney(offer.maxAmount, lang)}</p>
      <p className="mt-1 text-[11px] leading-5 text-slate-500">{offer.annualInterestPercent}% {lang === 'bn' ? 'বার্ষিক নমুনা সরল সুদ' : 'illustrative simple annual interest'}</p>
      <p className="mt-1 text-[11px] leading-5 text-slate-500">{lang === 'bn' ? 'মানক' : 'Standard'} {offer.standardMaxMonths} {text.month} · {lang === 'bn' ? 'সর্বোচ্চ' : 'Up to'} {offer.extendedMaxMonths} {text.month}</p>
      <div className="mt-3 rounded-xl bg-emerald-50/70 p-2.5"><p className="text-[9px] font-bold leading-4 text-emerald-800">{paymentLabel}</p><p className="mt-0.5 text-sm font-extrabold text-emerald-950">{formatMoney(plan.estimatedInstallment, lang)}</p></div>
      <div className="mt-3 flex flex-wrap gap-1.5"><SmallTag tone={purposeMatches ? 'green' : 'slate'}>{purposeMatches ? (lang === 'bn' ? 'উদ্দেশ্য মেলে' : 'Purpose match') : (lang === 'bn' ? 'উদ্দেশ্য তালিকায় নেই' : 'Purpose not listed')}</SmallTag><SmallTag tone={cropSupported ? 'green' : 'slate'}>{cropSupported ? (lang === 'bn' ? 'ফসল সমর্থিত' : 'Crop supported') : (lang === 'bn' ? 'ফসল তালিকায় নেই' : 'Crop not listed')}</SmallTag></div>
      <span className="mt-auto pt-3 text-xs font-extrabold text-emerald-800">{selected ? (lang === 'bn' ? 'নির্বাচিত ঋণ প্রস্তাব' : 'Selected loan offer') : (lang === 'bn' ? 'এই প্রস্তাব নির্বাচন করুন' : 'Select this offer')}</span>
    </button>;
  };

  const invalidAmount = draft.amount > MAX_ELIGIBLE_LIMIT;
  return <section aria-labelledby="loan-suggestions-title" className="loan-suggestions-section space-y-5 rounded-[1.75rem] border border-emerald-100 bg-gradient-to-b from-white to-emerald-50/35 p-5 sm:p-7">
    <div className="text-center"><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-emerald-700">{lang === 'bn' ? 'পরিমাণভিত্তিক প্রস্তাবনা' : 'Amount-based suggestions'}</p><h2 id="loan-suggestions-title" className="font-bangla mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">{lang === 'bn' ? 'আপনার জন্য উপযুক্ত ঋণ সুবিধা' : 'Loan options suited to you'}</h2><p className="font-bangla mx-auto mt-2 max-w-2xl text-sm leading-6 text-slate-500">{lang === 'bn' ? 'আপনার প্রয়োজনীয় ঋণের পরিমাণ অনুযায়ী উপলব্ধ ঋণ সুবিধাগুলো দেখুন।' : 'Explore available loan options for the amount you need.'}</p></div>
    {offers.length === 0 ? <div className="rounded-2xl border border-dashed border-emerald-200 bg-white/80 px-4 py-8 text-center text-sm leading-6 text-slate-500" aria-live="polite">
      {draft.amount <= 0
        ? (lang === 'bn' ? 'প্রস্তাব দেখতে ঋণের পরিমাণ লিখুন।' : 'Enter a loan amount above to see matching offers.')
        : invalidAmount
          ? (lang === 'bn' ? 'ঋণের পরিমাণ বিদ্যমান ডেমো সীমার বাইরে।' : 'This amount is outside the existing demo limit.')
          : (lang === 'bn' ? 'এই পরিমাণ ও নির্বাচিত পরিশোধের মেয়াদে কোনো বিদ্যমান ঋণ প্যাকেজ মেলে না।' : 'No existing loan package matches this amount and repayment term.')}
    </div> : <div className={`loan-suggestion-content ${refreshing ? 'loan-suggestions-refreshing' : ''}`} aria-live="polite">
      <div className="loan-suggestion-viewport" aria-label={lang === 'bn' ? 'নির্বাচনযোগ্য ঋণ প্রস্তাবনা' : 'Selectable loan suggestions'}>
        <div className="loan-suggestion-track" style={{ '--loan-suggestion-duration': duration } as CSSProperties}>
          {[0, 1].map((groupIndex) => <div className="loan-suggestion-group" key={groupIndex} aria-hidden={groupIndex === 1}>
            {Array.from({ length: repeatCount }, (_, copyIndex) => <div className="loan-suggestion-copy" key={copyIndex} aria-hidden={copyIndex > 0}>
              {offers.map((offer, index) => renderOffer(offer, index, copyIndex, groupIndex))}
            </div>)}
          </div>)}
        </div>
      </div>
      <p className="mt-3 text-center text-[10px] leading-4 text-slate-500">{lang === 'bn' ? 'প্রস্তাব নির্বাচন করলে ঋণ প্যাকেজ আপডেট হবে; আবেদন ধাপ স্বয়ংক্রিয়ভাবে এগোবে না। সব হিসাব নমুনাভিত্তিক।' : 'Selecting an offer updates the loan package only; it does not advance the application. All estimates are illustrative.'}</p>
    </div>}
  </section>;
}

const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-emerald-500';

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block min-w-0"><span className="mb-1.5 block text-xs font-bold text-slate-700">{label}</span>{children}</label>;
}

function SummaryCell({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return <div className={`rounded-xl border p-3 ${highlight ? 'border-emerald-200 bg-white' : 'border-white bg-white/70'}`}><p className="text-[10px] font-bold leading-4 text-slate-500">{label}</p><p className={`mt-1 text-sm font-extrabold ${highlight ? 'text-emerald-900' : 'text-slate-800'}`}>{value}</p></div>;
}

function GuidedProgress({ current, lang }: { current: 1 | 2 | 3 | 4 | 5; lang: Language }) {
  const labels = lang === 'bn'
    ? ['ঋণের পরিমাণ', 'সারাংশ ও ধরন', 'কৃষিতথ্য', 'পরিশোধ', 'চূড়ান্ত পর্যালোচনা']
    : ['Loan amount', 'Summary & type', 'Farm details', 'Repayment', 'Final review'];
  return <nav aria-label={lang === 'bn' ? 'ঋণ আবেদনের ধাপ' : 'Loan application steps'} className="guided-progress rounded-2xl border border-emerald-100 bg-white/80 p-3 sm:p-4">
    <ol className="grid grid-cols-2 gap-2 sm:grid-cols-5">
      {labels.map((label, index) => {
        const step = index + 1;
        const complete = step < current;
        const active = step === current;
        return <li key={label} aria-current={active ? 'step' : undefined} className={`flex min-h-10 items-center gap-2 rounded-xl px-2 py-2 text-[10px] font-bold leading-4 transition-colors sm:text-xs ${active ? 'bg-emerald-800 text-white' : complete ? 'bg-emerald-50 text-emerald-900' : 'bg-slate-50 text-slate-400'}`}>
          <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] ${active ? 'bg-white/20' : complete ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-500'}`}>{complete ? <CheckCircle2 size={14} /> : step}</span><span>{label}</span>
        </li>;
      })}
    </ol>
  </nav>;
}

function CardValue({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2"><span className="text-[10px] font-bold text-slate-500">{label}</span><strong className="text-right text-xs text-slate-800">{value}</strong></div>;
}

function RequestCard({ request, text, lang, dateText }: { request: LoanRequest; text: (typeof copy)[Language]; lang: Language; dateText: (date: string) => string }) {
  return <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
    <div className="flex items-start justify-between gap-2"><div><p className="text-[10px] font-extrabold text-emerald-800">{request.id}</p><p className="mt-1 text-sm font-extrabold text-slate-900">{request.offerName}</p></div><SmallTag tone={request.providerType === 'bank' ? 'blue' : 'green'}>{request.providerType === 'bank' ? text.bank : text.ngo}</SmallTag></div>
    <p className="mt-2 text-xs text-slate-600">{text.requestAmount}: {formatMoney(request.draft.amount, lang)} · {text.totalRepayment}: {formatMoney(request.plan.totalRepayment, lang)}</p>
    <p className="mt-1 text-[10px] leading-4 text-slate-500">{text.status} · {text.requestDate}: {dateText(request.submittedAt)}</p>
  </div>;
}

function LoanDetails({
  offer, draft, plan, eligible, canApply, text, lang, purposeLabel, cropName,
  cropStageLabel, landUnitLabel, harvestDateText, weatherLabel, supportedCropsText,
  formatMoney: money, onClose, onApply, error,
}: {
  offer: LoanOffer;
  draft: LoanApplicationDraft;
  plan: ReturnType<typeof calculateLoanPlan>;
  eligible: boolean;
  canApply: boolean;
  text: (typeof copy)[Language];
  lang: Language;
  purposeLabel: string;
  cropName: string;
  cropStageLabel: string;
  landUnitLabel: string;
  harvestDateText: string;
  weatherLabel: string;
  supportedCropsText: string;
  formatMoney: (value: number) => string;
  onClose: () => void;
  onApply: () => void;
  error: string;
}) {
  const rows = [
    [text.principal, money(plan.principal)],
    [text.interest, `${money(plan.interestCharge)} (${offer.annualInterestPercent}% simple annual demo rate)`],
    [text.installmentFee, money(plan.installmentCharge)],
    [text.extensionFee, `${money(plan.extensionCharge)} · ${plan.extensionMonths} ${text.month}`],
    [text.confirmationFee, money(plan.confirmationCharge)],
    [text.totalRepayment, money(plan.totalRepayment)],
    [draft.installments ? (draft.installmentSchedule === 'monthly' ? text.monthly : text.atHarvest) : text.atMaturity, money(plan.estimatedInstallment)],
  ];
  return <>
    <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 p-5 sm:p-6"><div><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-emerald-700">{text.details}</p><h2 className="mt-1 text-xl font-extrabold text-slate-900">{offer.name}</h2><p className="mt-1 text-xs text-slate-500">{offer.providerName}</p></div><button type="button" onClick={onClose} aria-label={text.close} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">{text.close}</button></div>
    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-5 sm:p-6">
      <div className="grid gap-3 sm:grid-cols-2">
        <DetailBlock title={text.provider} value={offer.providerProfile[lang]} />
        <DetailBlock title={text.exactLimits} value={`${money(offer.minAmount)} – ${money(offer.maxAmount)} · ${text.maxEligible}: ${money(MAX_ELIGIBLE_LIMIT)}`} />
        <DetailBlock title={text.interestRate} value={`${offer.annualInterestPercent}% simple annual illustrative interest`} />
        <DetailBlock title={text.termRules} value={`${text.standardMax}: ${offer.standardMaxMonths} ${text.month}. ${text.extendedMax}: ${offer.extendedMaxMonths} ${text.month}. ${text.extensionPolicy}`} />
      </div>
      <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
        <h3 className="text-sm font-extrabold text-slate-900">{text.totalRepayment}</h3>
        <div className="mt-3 space-y-2">{rows.map(([label, value]) => <div key={label} className="flex items-start justify-between gap-4 border-b border-slate-200/70 pb-2 text-xs last:border-0 last:pb-0"><span className="text-slate-500">{label}</span><strong className="text-right text-slate-800">{value}</strong></div>)}</div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <DetailBlock title={text.installmentSchedule} value={draft.installments ? `${draft.installmentSchedule === 'monthly' ? text.monthlyPlan : text.harvestPlan} · ${plan.installmentCount} payment(s) · ${text.installmentNoFee}` : text.planDisabled} />
        <DetailBlock title={text.weatherEligibility} value={`${offer.weatherHarvestTerms[lang]} ${text.weatherEligibilityText}`} />
        <DetailBlock title={text.purpose} value={`${purposeLabel}${draft.purpose === 'other' && draft.customPurpose ? ` · ${draft.customPurpose}` : ''}`} />
        <DetailBlock title={text.cropInfo} value={`${cropName} · ${draft.landArea} ${landUnitLabel} · ${cropStageLabel} · ${harvestDateText} · ${weatherLabel}`} />
        <DetailBlock title={text.eligibleCrops} value={supportedCropsText} />
      </div>
      <p className="rounded-xl border border-sky-100 bg-sky-50 p-3 text-xs leading-5 text-sky-900">{draft.expectedYieldNote}</p>
      {!canApply && <p className="flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-semibold leading-5 text-amber-950"><LockKeyhole size={15} className="mt-0.5 shrink-0" />{text.lock}</p>}
      {!eligible && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800">{text.eligibilityError}</p>}
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800">{error}</p>}
    </div>
    <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-100 p-5 sm:flex-row sm:justify-end sm:p-6">
      <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50">{text.close}</button>
      <PrimaryButton onClick={onApply} disabled={!canApply || !eligible}>{text.apply}</PrimaryButton>
    </div>
  </>;
}

function DetailBlock({ title, value }: { title: string; value: string }) {
  return <div className="rounded-xl border border-slate-100 bg-white p-3"><p className="text-[10px] font-extrabold uppercase tracking-wide text-emerald-800">{title}</p><p className="mt-1 text-xs leading-5 text-slate-600">{value}</p></div>;
}


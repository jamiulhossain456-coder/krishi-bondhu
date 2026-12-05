import type { AreaUnit, LocalText } from './cropDisease';

export interface BangladeshUpazila {
  id: string;
  name: LocalText;
  latitude: number;
  longitude: number;
}

export interface BangladeshDistrict {
  id: string;
  name: LocalText;
  upazilas: BangladeshUpazila[];
}

export interface DemoAgroStore {
  id: string;
  name: string;
  address: string;
  districtId: string;
  upazilaId: string;
  latitude: number;
  longitude: number;
  source: LocalText;
  estimatedPricePerGram: number;
  estimatedPricePerMl: number;
  fulfillment: ('pickup' | 'delivery')[];
}

export interface PesticideOrder {
  id: string;
  profileId: string;
  createdAt: string;
  diseaseId: string;
  treatmentId: string;
  treatmentName: string;
  quantity: number;
  unit: 'g' | 'ml';
  waterLitres: number;
  landArea: number;
  landUnit: AreaUnit;
  estimatedPrice: number;
  fulfillment: 'pickup' | 'delivery';
  storeId: string;
  storeName: string;
  storeAddress: string;
}

export const BANGLADESH_SERVICE_AREAS: BangladeshDistrict[] = [
  {
    id: 'bogura', name: { en: 'Bogura', bn: 'বগুড়া' }, upazilas: [
      { id: 'bogura-sadar', name: { en: 'Bogura Sadar', bn: 'বগুড়া সদর' }, latitude: 24.8465, longitude: 89.3775 },
      { id: 'gabtali', name: { en: 'Gabtali', bn: 'গাবতলী' }, latitude: 25.0025, longitude: 89.6661 },
      { id: 'sherpur-bogura', name: { en: 'Sherpur', bn: 'শেরপুর' }, latitude: 24.6683, longitude: 89.4213 },
    ],
  },
  {
    id: 'rangpur', name: { en: 'Rangpur', bn: 'রংপুর' }, upazilas: [
      { id: 'rangpur-sadar', name: { en: 'Rangpur Sadar', bn: 'রংপুর সদর' }, latitude: 25.7439, longitude: 89.2752 },
      { id: 'pirgacha', name: { en: 'Pirgacha', bn: 'পীরগাছা' }, latitude: 25.4158, longitude: 89.3866 },
    ],
  },
  {
    id: 'dhaka', name: { en: 'Dhaka', bn: 'ঢাকা' }, upazilas: [
      { id: 'savar', name: { en: 'Savar', bn: 'সাভার' }, latitude: 23.8583, longitude: 90.2667 },
      { id: 'dhanmondi', name: { en: 'Dhanmondi', bn: 'ধানমন্ডি' }, latitude: 23.7461, longitude: 90.3742 },
    ],
  },
  {
    id: 'rajshahi', name: { en: 'Rajshahi', bn: 'রাজশাহী' }, upazilas: [
      { id: 'rajshahi-sadar', name: { en: 'Rajshahi Sadar', bn: 'রাজশাহী সদর' }, latitude: 24.3745, longitude: 88.6042 },
      { id: 'paba', name: { en: 'Paba', bn: 'পবা' }, latitude: 24.4319, longitude: 88.6278 },
    ],
  },
  {
    id: 'jashore', name: { en: 'Jashore', bn: 'যশোর' }, upazilas: [
      { id: 'jashore-sadar', name: { en: 'Jashore Sadar', bn: 'যশোর সদর' }, latitude: 23.1667, longitude: 89.2167 },
      { id: 'chaugachha', name: { en: 'Chaugachha', bn: 'চৌগাছা' }, latitude: 23.2667, longitude: 89.0333 },
    ],
  },
  {
    id: 'cumilla', name: { en: 'Cumilla', bn: 'কুমিল্লা' }, upazilas: [
      { id: 'cumilla-sadar', name: { en: 'Cumilla Sadar', bn: 'কুমিল্লা সদর' }, latitude: 23.4607, longitude: 91.1809 },
      { id: 'debidwar', name: { en: 'Debidwar', bn: 'দেবিদ্বার' }, latitude: 23.6000, longitude: 90.9944 },
    ],
  },
];

export const DEMO_AGRO_STORES: DemoAgroStore[] = [
  {
    id: 'bogura-seed-care', name: 'KrishiBondhu Demo Agro Store · Bogura',
    address: 'Satmatha Road, Bogura Sadar, Bogura, Bangladesh', districtId: 'bogura', upazilaId: 'bogura-sadar',
    latitude: 24.8473, longitude: 89.3715, source: { en: 'Agritech Demo Partner Directory', bn: 'অ্যাগ্রিটেক ডেমো পার্টনার ডিরেক্টরি' },
    estimatedPricePerGram: 1.8, estimatedPricePerMl: 5.2, fulfillment: ['pickup', 'delivery'],
  },
  {
    id: 'bogura-farm-inputs', name: 'KrishiBondhu Demo Farm Inputs · Bogura',
    address: 'Jaleshwaritola, Bogura Sadar, Bogura, Bangladesh', districtId: 'bogura', upazilaId: 'bogura-sadar',
    latitude: 24.8518, longitude: 89.3692, source: { en: 'Agritech Demo Partner Directory', bn: 'অ্যাগ্রিটেক ডেমো পার্টনার ডিরেক্টরি' },
    estimatedPricePerGram: 1.65, estimatedPricePerMl: 5.5, fulfillment: ['pickup'],
  },
  {
    id: 'gabtali-crop-care', name: 'KrishiBondhu Demo Crop Care · Gabtali',
    address: 'Gabtali Bazar, Gabtali, Bogura, Bangladesh', districtId: 'bogura', upazilaId: 'gabtali',
    latitude: 25.0031, longitude: 89.6668, source: { en: 'Agritech Demo Partner Directory', bn: 'অ্যাগ্রিটেক ডেমো পার্টনার ডিরেক্টরি' },
    estimatedPricePerGram: 1.72, estimatedPricePerMl: 5.1, fulfillment: ['pickup', 'delivery'],
  },
  {
    id: 'sherpur-agro', name: 'KrishiBondhu Demo Agro Point · Sherpur',
    address: 'Sherpur Bazar, Sherpur, Bogura, Bangladesh', districtId: 'bogura', upazilaId: 'sherpur-bogura',
    latitude: 24.6688, longitude: 89.4203, source: { en: 'Agritech Demo Partner Directory', bn: 'অ্যাগ্রিটেক ডেমো পার্টনার ডিরেক্টরি' },
    estimatedPricePerGram: 1.7, estimatedPricePerMl: 5.3, fulfillment: ['pickup', 'delivery'],
  },
  {
    id: 'rangpur-agro', name: 'KrishiBondhu Demo Agro Store · Rangpur',
    address: 'Station Road, Rangpur Sadar, Rangpur, Bangladesh', districtId: 'rangpur', upazilaId: 'rangpur-sadar',
    latitude: 25.7446, longitude: 89.2755, source: { en: 'Agritech Demo Partner Directory', bn: 'অ্যাগ্রিটেক ডেমো পার্টনার ডিরেক্টরি' },
    estimatedPricePerGram: 1.82, estimatedPricePerMl: 5.4, fulfillment: ['pickup', 'delivery'],
  },
  {
    id: 'dhaka-agro', name: 'KrishiBondhu Demo Agro Store · Dhaka',
    address: 'Savar Bazar Road, Savar, Dhaka, Bangladesh', districtId: 'dhaka', upazilaId: 'savar',
    latitude: 23.8588, longitude: 90.2674, source: { en: 'Agritech Demo Partner Directory', bn: 'অ্যাগ্রিটেক ডেমো পার্টনার ডিরেক্টরি' },
    estimatedPricePerGram: 2.1, estimatedPricePerMl: 6.2, fulfillment: ['pickup', 'delivery'],
  },
  {
    id: 'rajshahi-agro', name: 'KrishiBondhu Demo Agro Store · Rajshahi',
    address: 'Shaheb Bazar, Rajshahi Sadar, Rajshahi, Bangladesh', districtId: 'rajshahi', upazilaId: 'rajshahi-sadar',
    latitude: 24.3749, longitude: 88.6036, source: { en: 'Agritech Demo Partner Directory', bn: 'অ্যাগ্রিটেক ডেমো পার্টনার ডিরেক্টরি' },
    estimatedPricePerGram: 1.76, estimatedPricePerMl: 5.0, fulfillment: ['pickup', 'delivery'],
  },
  {
    id: 'jashore-agro', name: 'KrishiBondhu Demo Agro Store · Jashore',
    address: 'Mujib Sarak, Jashore Sadar, Jashore, Bangladesh', districtId: 'jashore', upazilaId: 'jashore-sadar',
    latitude: 23.1674, longitude: 89.2160, source: { en: 'Agritech Demo Partner Directory', bn: 'অ্যাগ্রিটেক ডেমো পার্টনার ডিরেক্টরি' },
    estimatedPricePerGram: 1.88, estimatedPricePerMl: 5.3, fulfillment: ['pickup', 'delivery'],
  },
  {
    id: 'cumilla-agro', name: 'KrishiBondhu Demo Agro Store · Cumilla',
    address: 'Kandirpar, Cumilla Sadar, Cumilla, Bangladesh', districtId: 'cumilla', upazilaId: 'cumilla-sadar',
    latitude: 23.4613, longitude: 91.1814, source: { en: 'Agritech Demo Partner Directory', bn: 'অ্যাগ্রিটেক ডেমো পার্টনার ডিরেক্টরি' },
    estimatedPricePerGram: 1.9, estimatedPricePerMl: 5.6, fulfillment: ['pickup', 'delivery'],
  },
];

export const PESTICIDE_ORDER_STORAGE_KEY = 'krishibondhu.pesticide-orders.v1';

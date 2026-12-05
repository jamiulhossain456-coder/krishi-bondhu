import { useEffect, useMemo, useState } from 'react';
import { BadgeCheck, Calculator, CheckCircle2, ChevronDown, ClipboardCopy, MapPin, Minus, PackageOpen, Plus, Printer, ReceiptText, Search, ShoppingBag, Sprout, Trash2, Truck, X } from 'lucide-react';
import type { Language } from '../../types';
import { hasUserRole, type SessionUser } from '../../lib/auth';
import { Card, PrimaryButton, SectionTitle, SmallTag } from '../ui';
import { Modal } from '../ui/Modal';

type SeedRegion = 'Dhaka' | 'Rajshahi' | 'Rangpur' | 'Sylhet' | 'Barishal' | 'Khulna' | 'Chattogram' | 'Mymensingh';
type Elevation = 'high' | 'medium' | 'low';
type Soil = 'loamy' | 'clayey' | 'sandy' | 'saline';
type Irrigation = 'irrigated' | 'rainfed';
type Season = 'boro' | 'rabi' | 'kharif1' | 'kharif2';
type LandUnit = 'decimal' | 'katha' | 'bigha' | 'acre' | 'hectare';
type Fertility = 'standard' | 'low' | 'organic';
type Category = 'all' | 'seed' | 'fertilizer' | 'tool';
type Delivery = 'farm-gate' | 'pickup';

type Seed = {
  id: string; crop: string; cropBn: string; name: string; nameBn: string; maturity: number;
  germination: number; yield: number; regions: SeedRegion[]; elevations: Elevation[]; soils: Soil[];
  seasons: Season[]; irrigation: Irrigation[]; reason: string; reasonBn: string; kgPerDecimal: number; pricePerKg: number;
};

type Fertilizer = {
  id: string; brand: string; brandBn: string; crops: string[]; stage: string; stageBn: string; pricePerKg: number;
  generic: string; genericBn: string; composition: string; role: string; roleBn: string; timing: string; timingBn: string;
  compatibility: string; compatibilityBn: string;
};

type MarketItem = { id: string; category: Exclude<Category, 'all'>; name: string; nameBn: string; price: number; unit: string; stock: string; stockBn: string };
type CartItem = MarketItem & { quantity: number; kgQuantity?: number; fromCalculator?: boolean; calculatorSource?: string };
type OrderLog = { stage: number; message: string; createdAt: string };
type InputOrder = {
  id: string;
  receiptNumber: string;
  trackingId: string;
  total: number;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  delivery: Delivery;
  createdAt: string;
  buyerName: string;
  location: string;
  paymentMethod: string;
  paymentStatus: string;
  items: CartItem[];
  stage: number;
  progress: number;
  logs: OrderLog[];
};

type SavedState = {
  profile: { region: SeedRegion; elevation: Elevation; soil: Soil; irrigation: Irrigation; season: Season };
  crop: string;
  seedId: string;
  landArea: number;
  landUnit: LandUnit;
  fertility: Fertility;
  cart: CartItem[];
  orders: InputOrder[];
};

const seeds: Seed[] = [
  { id: 'brri28', crop: 'Rice', cropBn: 'ধান', name: 'BRRI Dhan 28', nameBn: 'বিআরআরআই ধান ২৮', maturity: 140, germination: 92, yield: 5.4, regions: ['Dhaka','Rajshahi','Rangpur','Mymensingh'], elevations: ['medium','high'], soils: ['loamy','clayey'], seasons: ['boro','rabi','kharif1'], irrigation: ['irrigated','rainfed'], reason: 'Strong yield for irrigated boro land', reasonBn: 'সেচযুক্ত বোরো জমির জন্য ভালো ফলন', kgPerDecimal: 0.08, pricePerKg: 65 },
  { id: 'brri29', crop: 'Rice', cropBn: 'ধান', name: 'BRRI Dhan 29', nameBn: 'বিআরআরআই ধান ২৯', maturity: 160, germination: 94, yield: 6.2, regions: ['Dhaka','Rajshahi','Rangpur','Mymensingh','Barishal'], elevations: ['medium','low'], soils: ['loamy','clayey'], seasons: ['boro','rabi'], irrigation: ['irrigated'], reason: 'High-yielding boro choice for alluvial soil', reasonBn: 'পলি জমির জন্য উচ্চ-ফলনশীল বোরো জাত', kgPerDecimal: 0.08, pricePerKg: 68 },
  { id: 'brri89', crop: 'Rice', cropBn: 'ধান', name: 'BRRI Dhan 89', nameBn: 'বিআরআরআই ধান ৮৯', maturity: 145, germination: 93, yield: 5.8, regions: ['Rangpur','Rajshahi','Dhaka','Khulna'], elevations: ['medium','high'], soils: ['loamy','sandy'], seasons: ['boro','rabi','kharif1'], irrigation: ['irrigated','rainfed'], reason: 'Short duration and strong lodging resistance', reasonBn: 'স্বল্পমেয়াদি ও পড়ে যাওয়া প্রতিরোধী', kgPerDecimal: 0.08, pricePerKg: 70 },
  { id: 'bina10', crop: 'Rice', cropBn: 'ধান', name: 'BINA Dhan-10', nameBn: 'বিনা ধান-১০', maturity: 135, germination: 91, yield: 5.1, regions: ['Khulna','Barishal','Chattogram','Sylhet'], elevations: ['low','medium'], soils: ['saline','clayey'], seasons: ['kharif1','kharif2','rabi'], irrigation: ['irrigated','rainfed'], reason: 'Suitable for saline and coastal lowland', reasonBn: 'লবণাক্ত ও উপকূলীয় নিচু জমির উপযোগী', kgPerDecimal: 0.08, pricePerKg: 72 },
  { id: 'bari25', crop: 'Potato', cropBn: 'আলু', name: 'BARI Alu-25', nameBn: 'বARI আলু-২৫', maturity: 90, germination: 95, yield: 28, regions: ['Rajshahi','Rangpur','Dhaka','Mymensingh'], elevations: ['high','medium'], soils: ['loamy','sandy'], seasons: ['rabi'], irrigation: ['irrigated'], reason: 'Good tuber size and storage quality', reasonBn: 'ভালো কন্দের আকার ও সংরক্ষণযোগ্যতা', kgPerDecimal: 0.55, pricePerKg: 58 },
  { id: 'hybrid-maize', crop: 'Maize', cropBn: 'ভুট্টা', name: 'Hybrid Maize (Demo)', nameBn: 'হাইব্রিড ভুট্টা (ডেমো)', maturity: 105, germination: 96, yield: 9.5, regions: ['Rajshahi','Rangpur','Dhaka','Chattogram'], elevations: ['high','medium'], soils: ['loamy','sandy'], seasons: ['rabi','kharif1'], irrigation: ['irrigated','rainfed'], reason: 'Reliable maize performance on well-drained land', reasonBn: 'সু-নিকাশযুক্ত জমিতে নির্ভরযোগ্য ভুট্টা ফলন', kgPerDecimal: 0.05, pricePerKg: 340 },
  { id: 'bari-tomato', crop: 'Tomato', cropBn: 'টমেটো', name: 'BARI Tomato', nameBn: 'বারি টমেটো', maturity: 75, germination: 90, yield: 30, regions: ['Dhaka','Rajshahi','Khulna','Sylhet'], elevations: ['high','medium'], soils: ['loamy','sandy'], seasons: ['rabi'], irrigation: ['irrigated'], reason: 'Widely adapted tomato variety for winter cultivation', reasonBn: 'শীতকালীন চাষের জন্য বিস্তৃতভাবে উপযোগী', kgPerDecimal: 0.001, pricePerKg: 1800 },
];

const fertilizers: Fertilizer[] = [
  { id: 'urea', brand: 'BCIC / KAFCO Urea', brandBn: 'বিসিআইসি / কাফকো ইউরিয়া', crops: ['Rice','Maize','Wheat','Vegetables','Jute'], stage: 'Rice & maize vegetative growth', stageBn: 'ধান ও ভুট্টার বৃ্দ্ধি পর্যায়', pricePerKg: 27, generic: 'Urea — Nitrogen fertilizer', genericBn: 'ইউরিয়া — নাইট্রোজেন সার', composition: '46% N', role: 'Promotes rapid vegetative growth, tillering and leaf protein formation.', roleBn: 'পাতার বৃদ্ধি, চারা গজানো ও প্রোটিন গঠনে সাহায্য করে।', timing: 'Split: basal 1/3; top-dress 1/3 at active tillering and 1/3 before heading.', timingBn: '৩ ভাগে: বপনের সময় ১/৩, সক্রিয় কুশি গঠনে ১/৩ ও মাথা বের হওয়ার আগে ১/৩।', compatibility: 'Do not leave on wet foliage. Keep dry; avoid mixing with strong alkaline lime.', compatibilityBn: 'ভেজা পাতায় রাখবেন না। শুকনো সংরক্ষণ করুন; ক্যালসিয়াম লাইক মিশাবেন না।' },
  { id: 'tsp', brand: 'TSP Complex', brandBn: 'টিএসপি কমপ্লেক্স', crops: ['Rice','Potato','Tomato','Chili','Vegetables'], stage: 'Root establishment & flowering', stageBn: 'মূল তৈরি ও ফুল ধরার পর্যায়', pricePerKg: 35, generic: 'Triple Super Phosphate', genericBn: 'ট্রিপল সুপার ফসফেট', composition: '46% P₂O₅', role: 'Supports strong roots, early establishment, flowering and seed formation.', roleBn: 'শক্ত মূল, প্রারম্ভিক বৃদ্ধি, ফুল ও বীজ গঠনে সহায়তা করে।', timing: 'Apply mainly as a basal dose before transplanting or final land preparation.', timingBn: 'চারা রোপণ বা শেষ জমি প্রস্তুতির আগে সাধারণত বেসাল ডোজ হিসেবে দিন।', compatibility: 'Compatible with most granular fertilizers; keep sealed and dry. Avoid prolonged wet storage.', compatibilityBn: 'বেশিরভাগ দানা সারযোগ্য; শুকনো ও সিল করা অবস্থায় রাখুন। দীর্ঘদিন ভেজা রাখবেন না।' },
  { id: 'mop', brand: 'BADC / Private MOP', brandBn: 'বিএডিসি / ব্যক্তিগত এমওপি', crops: ['Rice','Potato','Maize','Tomato','Chili'], stage: 'Yield & grain filling', stageBn: 'ফলন ও দানা ভরা', pricePerKg: 29, generic: 'Muriate of Potash', genericBn: 'মিউরিয়েট অব পটাশ', composition: '60% K₂O', role: 'Improves disease tolerance, water use, tuber quality and grain filling.', roleBn: 'রোগ প্রতিরোধ, পানি ব্যবস্থাপনা, কন্দের মান ও দানা ভরা উন্নত করে।', timing: 'Split with 1/2 basal and 1/2 at flowering or tuber bulking.', timingBn: 'অর্ধেক বেসাল ও অর্ধেক ফুল/কন্দ বাড়ার পর্যায়ে দিন।', compatibility: 'Keep away from moisture and corrosive metal; do not mix with strongly acidic liquids.', compatibilityBn: 'আর্দ্রতা ও ক্ষয়কারী ধাতু থেকে দূরে রাখুন; অম্লীয় তরল মিশাবেন না।' },
  { id: 'zinc-boron', brand: 'Syngenta / ACI Zinc & Boron', brandBn: 'সিনজেনটা / এসিআই জিঙ্ক ও বোরন', crops: ['Rice','Tomato','Chili','Vegetables','Maize'], stage: 'Micronutrient correction', stageBn: 'অতিক্ষুদ্র পুষ্টি সংশোধন', pricePerKg: 240, generic: 'Zinc Sulphate + Boron', genericBn: 'জিংক সালফেট + বোরন', composition: 'Zn 21–23%; B 10–20%', role: 'Corrects zinc deficiency and supports pollination, pollen viability and fruit set.', roleBn: 'জিংকের অভাব দূর ও পরাগায়ন ও ফল ধরা উন্নত করে।', timing: 'Apply deficient soils at basal stage or foliar use only at low approved label rates.', timingBn: 'অভাবজনিত জমিতে বেসাল বা প্রাপ্ত লেবেলমাত্রায় পাতার উপরে প্রয়োগ করুন।', compatibility: 'Do not exceed label dose or tank-mix with unknown alkaline products; test first.', compatibilityBn: 'লেবেল মাত্রা অতিক্রম করবেন না; অজানা ক্ষারীয় পণ্য আগে টেস্ট করুন।' },
  { id: 'vermicompost', brand: 'Kazi / ACI Vermicompost', brandBn: 'কাজী / এসিআই ভার্মিকম্পোস্ট', crops: ['Rice','Potato','Tomato','Chili','Vegetables','Jute'], stage: 'Soil health & organic boost', stageBn: 'মাটির স্বাস্থ্য ও জৈব সংযোজন', pricePerKg: 12, generic: 'Organic Vermicompost', genericBn: 'জৈব ভার্মিকম্পোস্ট', composition: 'N-P-K variable; humus and microbes', role: 'Improves soil structure, water retention and slow nutrient availability.', roleBn: 'মাটির গঠন, পানিধারণ ও ধীরে পুষ্টি সরবরাহ উন্নত করে।', timing: 'Apply during final land preparation and mix evenly into the root zone.', timingBn: 'শেষ জমি প্রস্তুতির সময় সমানভাবে মূল এলাকা মিশিয়ে দিন।', compatibility: 'Avoid raw manure mixing and prolonged sun exposure; store cool and covered.', compatibilityBn: 'কাঁচা গোবর মেশাবেন না ও রোদে দীর্ঘ রাখবেন না; ঠান্ডা ও ঢাকনায় রাখুন।' },
];

const marketItems: MarketItem[] = [
  { id: 'market-brri29', category: 'seed', name: 'BRRI Dhan 29 Seed', nameBn: 'বিআরআরআই ধান ২৯ বীজ', price: 68, unit: 'kg', stock: 'In stock', stockBn: 'মজুদ আছে' },
  { id: 'market-bari25', category: 'seed', name: 'BARI Alu-25 Seed', nameBn: 'বারি আলু-২৫ বীজ', price: 58, unit: 'kg', stock: 'In stock', stockBn: 'মজুদ আছে' },
  { id: 'market-urea', category: 'fertilizer', name: 'Urea Fertilizer', nameBn: 'ইউরিয়া সার', price: 27, unit: 'kg', stock: 'In stock', stockBn: 'মজুদ আছে' },
  { id: 'market-tsp', category: 'fertilizer', name: 'Triple Super Phosphate', nameBn: 'ট্রিপল সুপার ফসফেট', price: 35, unit: 'kg', stock: 'In stock', stockBn: 'মজুদ আছে' },
  { id: 'market-sprayer', category: 'tool', name: 'Knapsack Sprayer', nameBn: 'নাপসেক স্প্রে মেশিন', price: 1450, unit: 'piece', stock: 'In stock', stockBn: 'মজুদ আছে' },
  { id: 'market-meter', category: 'tool', name: 'Soil Moisture & pH Meter', nameBn: 'মাটি আর্দ্রতা ও পিএইচ মিটার', price: 980, unit: 'piece', stock: 'In stock', stockBn: 'মজুদ আছে' },
  { id: 'market-weeder', category: 'tool', name: 'Hand Weeder / Nirani', nameBn: 'হাতের নিড়ানি', price: 420, unit: 'piece', stock: 'In stock', stockBn: 'মজুদ আছে' },
  { id: 'market-sickle', category: 'tool', name: 'Serrated Harvesting Sickle', nameBn: 'দাঁতালো ফসল কাটার কাস্তে', price: 360, unit: 'piece', stock: 'In stock', stockBn: 'মজুদ আছে' },
  { id: 'market-ppe', category: 'tool', name: 'Protective Spraying PPE Kit', nameBn: 'স্প্রেতে নিরাপত্তা পিপিই কিট', price: 780, unit: 'kit', stock: 'In stock', stockBn: 'মজুদ আছে' },
  { id: 'market-watering', category: 'tool', name: 'Watering Can / Drip Kit', nameBn: 'পানি দান / ড্রিপ কিট', price: 650, unit: 'piece', stock: 'In stock', stockBn: 'মজুদ আছে' },
];

const defaultSaved = (profileId: string): SavedState => ({
  profile: { region: 'Rangpur', elevation: 'medium', soil: 'loamy', irrigation: 'irrigated', season: 'rabi' },
  crop: 'Rice',
  seedId: 'brri28',
  landArea: 1,
  landUnit: 'bigha',
  fertility: 'standard',
  cart: [],
  orders: [],
});

function loadSavedState(storageKey: string, profileId: string): SavedState {
  try {
    const parsed: Partial<SavedState> | null = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (!parsed || !Array.isArray(parsed.cart)) return defaultSaved(profileId);
    const fallback = defaultSaved(profileId);
    const orders = Array.isArray(parsed.orders) ? parsed.orders.map((savedOrder, index): InputOrder => {
      if (savedOrder && 'receiptNumber' in savedOrder && 'trackingId' in savedOrder && Array.isArray(savedOrder.items) && Array.isArray(savedOrder.logs)) {
        return savedOrder as InputOrder;
      }
      const createdAt = savedOrder?.createdAt ?? new Date().toISOString();
      const suffix = String(index + 1).padStart(4, '0');
      const trackingId = `TRK-INP-${suffix}`;
      return {
        id: trackingId,
        receiptNumber: `RCP-INP-${suffix}`,
        trackingId,
        total: savedOrder?.total ?? 0,
        subtotal: savedOrder?.total ?? 0,
        deliveryFee: 0,
        discount: 0,
        delivery: savedOrder?.delivery ?? 'pickup',
        createdAt,
        buyerName: 'Customer',
        location: fallback.profile.region,
        paymentMethod: 'Cash on delivery',
        paymentStatus: 'Payable on order completion',
        items: [],
        stage: 0,
        progress: 25,
        logs: [{ stage: 0, message: 'Order imported from prior saved order', createdAt }],
      };
    }) : [];
    return {
      ...fallback,
      ...parsed,
      profile: { ...fallback.profile, ...parsed.profile },
      cart: parsed.cart,
      orders,
    };
  } catch {
    return defaultSaved(profileId);
  }
}

export default function AgriInputMarketplace({ lang, user, onOpenAuth }: { lang: Language; user: SessionUser | null; onOpenAuth: () => void }) {
  const storageKey = `krishibondhu.agri-inputs.v1:${user?.id ?? 'guest'}`;
  const [saved, setSaved] = useState<SavedState>(() => loadSavedState(storageKey, user?.id ?? 'guest'));
  const [category, setCategory] = useState<Category>('all');
  const [search, setSearch] = useState('');
  const [fertilizerCrop, setFertilizerCrop] = useState(saved.crop);
  const [details, setDetails] = useState<Fertilizer | null>(null);
  const [delivery, setDelivery] = useState<Delivery>('farm-gate');
  const [receipt, setReceipt] = useState<InputOrder | null>(null);
  const [copiedReceipt, setCopiedReceipt] = useState<'copied' | 'failed' | null>(null);
  const [highlight, setHighlight] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const bn = lang === 'bn';
  const hasMarketAccess = hasUserRole(user, 'farmer') || hasUserRole(user, 'buyer');
  const requireMarketAccess = () => {
    if (hasMarketAccess) return true;
    onOpenAuth();
    return false;
  };

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(saved));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [saved, storageKey]);

  const update = (patch: Partial<SavedState>) => setSaved((old) => ({ ...old, ...patch }));

  const rankedSeeds = useMemo(() => seeds.map((seed) => {
    let score = 0;
    if (seed.regions.includes(saved.profile.region)) score += 4;
    if (seed.elevations.includes(saved.profile.elevation)) score += 3;
    if (seed.soils.includes(saved.profile.soil)) score += 3;
    if (seed.irrigation.includes(saved.profile.irrigation)) score += 2;
    if (seed.seasons.includes(saved.profile.season)) score += 3;
    return { seed, score };
  }).sort((a, b) => b.score - a.score), [saved.profile]);

  const unitsToDecimals: Record<LandUnit, number> = { decimal: 1, katha: 1.65, bigha: 33, acre: 100, hectare: 247.11 };
  const decimals = saved.landArea * unitsToDecimals[saved.landUnit];
  const selectedSeed = seeds.find((seed) => seed.id === saved.seedId) ?? seeds[0];
  const fertilityMultiplier = saved.fertility === 'low' ? 1.18 : saved.fertility === 'organic' ? 0.82 : 1;
  const seedKg = selectedSeed.kgPerDecimal * decimals * fertilityMultiplier;

  const fertilizerQuantities = useMemo(() => {
    if (fertilizerCrop === 'Rice') return [{ id: 'urea', name: bn ? 'ইউরিয়া' : 'Urea', kg: 2.4 * decimals * fertilityMultiplier, price: 27 }, { id: 'tsp', name: bn ? 'টিএসপি' : 'TSP', kg: 1.7 * decimals * fertilityMultiplier, price: 35 }, { id: 'mop', name: bn ? 'এমওপি' : 'MOP', kg: 1.1 * decimals * fertilityMultiplier, price: 29 }];
    if (fertilizerCrop === 'Potato') return [{ id: 'urea', name: bn ? 'ইউরিয়া' : 'Urea', kg: 2.8 * decimals * fertilityMultiplier, price: 27 }, { id: 'tsp', name: bn ? 'টিএসপি' : 'TSP', kg: 2.2 * decimals * fertilityMultiplier, price: 35 }, { id: 'mop', name: bn ? 'এমওপি' : 'MOP', kg: 2.0 * decimals * fertilityMultiplier, price: 29 }];
    return [{ id: 'urea', name: bn ? 'ইউরিয়া' : 'Urea', kg: 1.9 * decimals * fertilityMultiplier, price: 27 }, { id: 'tsp', name: bn ? 'টিএসপি' : 'TSP', kg: 1.4 * decimals * fertilityMultiplier, price: 35 }, { id: 'mop', name: bn ? 'এমওপি' : 'MOP', kg: 1.2 * decimals * fertilityMultiplier, price: 29 }];
  }, [fertilizerCrop, decimals, fertilityMultiplier, bn]);

  const seedCost = seedKg * selectedSeed.pricePerKg;
  const fertilizerCost = fertilizerQuantities.reduce((sum, item) => sum + item.kg * item.price, 0);
  const calculatorTotal = seedCost + fertilizerCost;
  const seedGrowSteps = bn
    ? [
      ['ভালো বীজ বাছুন', 'বিশ্বস্ত উৎসের প্রত্যয়নকৃত, পরিষ্কার ও অক্ষত বীজ নিন।'],
      ['অঙ্কুরোদগম পরীক্ষা', 'বপনের আগে অল্প বীজ ভিজিয়ে অঙ্কুরোদগম দেখুন; দুর্বল বা রোগাক্রান্ত বীজ বাদ দিন।'],
      ['জমি প্রস্তুত করুন', 'ফসল অনুযায়ী ঝুরঝুরে বীজতলা বা জমি তৈরি করুন এবং পানি নিষ্কাশনের ব্যবস্থা রাখুন।'],
      ['সঠিকভাবে বপন করুন', 'বীজের প্যাকেট ও স্থানীয় কৃষি কর্মকর্তার নির্দেশনা অনুযায়ী বপনের সময়, গভীরতা ও দূরত্ব মানুন।'],
      ['চারা পরিচর্যা করুন', 'হালকা সেচ দিন, আগাছা নিয়ন্ত্রণ করুন এবং অতিরিক্ত পানি জমতে দেবেন না।'],
    ]
    : [
      ['Choose quality seed', 'Use clean, intact, certified seed from a trusted source.'],
      ['Check germination', 'Test a small sample before sowing; discard weak or diseased seed.'],
      ['Prepare the field', 'Prepare a fine seedbed or planting area for the crop and ensure drainage.'],
      ['Sow correctly', 'Follow the seed label and local extension advice for sowing time, depth and spacing.'],
      ['Care for seedlings', 'Water gently, control weeds and avoid standing water around young plants.'],
    ];
  const fertilizerApplySteps = bn
    ? [
      ['মাটি ও সুপারিশ যাচাই', 'সম্ভব হলে মাটি পরীক্ষা করুন এবং ফসল/এলাকার জন্য কৃষি সম্প্রসারণ অধিদপ্তরের সুপারিশ নিন।'],
      ['বেসাল সার দিন', 'জমি তৈরির সময় নির্ধারিত বেসাল সার মাটির সঙ্গে সমানভাবে মিশিয়ে দিন।'],
      ['নাইট্রোজেন ভাগ করুন', 'ইউরিয়ার মতো দ্রুত কার্যকর সার একবারে না দিয়ে ফসলের পর্যায় অনুযায়ী ভাগ করে উপরিপ্রয়োগ করুন।'],
      ['নিরাপদ সময়ে প্রয়োগ', 'মাটি আর্দ্র থাকলে সার দিন; ভারী বৃষ্টির আগে নয়, এবং পাতা/কাণ্ডে দানা সার জমতে দেবেন না।'],
      ['সেচ ও সংরক্ষণ', 'প্রয়োজনমতো সেচ দিন; সার শুকনো, চিহ্নিত ও শিশু/পশুর নাগালের বাইরে রাখুন।'],
    ]
    : [
      ['Check soil and advice', 'Use a soil test where possible and follow crop- and area-specific DAE guidance.'],
      ['Apply basal nutrients', 'At land preparation, spread the recommended basal fertilizer evenly and mix it into soil.'],
      ['Split nitrogen', 'Do not apply all fast-acting nitrogen at once; top-dress in crop-stage splits as locally advised.'],
      ['Apply safely', 'Apply to moist soil, not before heavy rain; keep granular fertilizer off leaves and stems.'],
      ['Water and store', 'Irrigate as appropriate and keep fertilizer dry, labelled, and away from children and animals.'],
    ];
  const lineSubtotal = (item: CartItem) => Math.round(item.price * (item.kgQuantity ?? item.quantity));
  const cartSubtotal = saved.cart.reduce((sum, item) => sum + lineSubtotal(item), 0);
  const deliveryWeightKg = saved.cart.reduce((sum, item) => sum + (item.unit === 'kg' ? item.kgQuantity ?? item.quantity : 0), 0);
  const deliveryFee = delivery === 'pickup' ? 0 : saved.cart.length ? 50 + Math.ceil(deliveryWeightKg / 10) * 10 : 0;
  const cartDiscount = 0;
  const cartTotal = cartSubtotal + deliveryFee - cartDiscount;

  function scrollToCalculator(seed?: Seed) {
    if (seed) {
      setFertilizerCrop(seed.crop);
      update({ seedId: seed.id, crop: seed.crop });
    }
    setHighlight(true);
    window.setTimeout(() => setHighlight(false), 2200);
    document.getElementById('seed-calculator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function addMarketItem(item: MarketItem, quantity = 1, fromCalculator = false, kgQuantity?: number) {
    if (!requireMarketAccess()) return;
    const calculatorSource = fromCalculator ? `${saved.landArea} ${saved.landUnit}` : undefined;
    setSaved((old) => {
      const existing = old.cart.find((cartItem) => cartItem.id === item.id && !!cartItem.fromCalculator === fromCalculator);
      if (existing) return { ...old, cart: old.cart.map((cartItem) => cartItem.id === item.id && !!cartItem.fromCalculator === fromCalculator ? {
        ...cartItem,
        quantity: cartItem.quantity + quantity,
        kgQuantity: fromCalculator ? (cartItem.kgQuantity ?? cartItem.quantity) + (kgQuantity ?? quantity) : cartItem.kgQuantity,
        calculatorSource: calculatorSource && calculatorSource !== cartItem.calculatorSource ? (bn ? 'একাধিক জমি' : 'Multiple plots') : calculatorSource ?? cartItem.calculatorSource,
      } : cartItem) };
      return { ...old, cart: [...old.cart, { ...item, quantity, kgQuantity, fromCalculator, calculatorSource }] };
    });
  }

  function addCalculatedBundle() {
    const seedItem: MarketItem = { id: `calc-${selectedSeed.id}`, category: 'seed', name: selectedSeed.name, nameBn: selectedSeed.nameBn, price: selectedSeed.pricePerKg, unit: 'kg', stock: 'In stock', stockBn: 'মজুদ আছে' };
    addMarketItem(seedItem, seedKg, true, seedKg);
    addFertilizerBundle();
  }

  function addFertilizerBundle() {
    fertilizerQuantities.forEach((item) => addMarketItem({ id: `calc-${item.id}`, category: 'fertilizer', name: item.name, nameBn: item.name, price: item.price, unit: 'kg', stock: 'In stock', stockBn: 'মজুদ আছে' }, item.kg, true, item.kg));
  }

  function changeCart(id: string, delta: number) {
    if (!requireMarketAccess()) return;
    setSaved((old) => ({
      ...old,
      cart: old.cart.map((item) => {
        if (item.id !== id) return item;
        const step = item.fromCalculator && item.unit === 'kg' ? 0.1 : 1;
        const minimum = item.fromCalculator && item.unit === 'kg' ? 0.01 : 1;
        const quantity = Math.max(minimum, Number((item.quantity + delta * step).toFixed(2)));
        return { ...item, quantity, ...(item.kgQuantity !== undefined ? { kgQuantity: quantity } : {}) };
      }),
    }));
  }

  function removeCart(id: string) {
    if (!requireMarketAccess()) return;
    setSaved((old) => ({ ...old, cart: old.cart.filter((item) => item.id !== id) }));
  }

  function visitMarketplaceItem(item: CartItem) {
    const marketplaceId = item.id.startsWith('calc-') ? `market-${item.id.slice(5)}` : item.id;
    const marketplaceItem = marketItems.find(({ id }) => id === marketplaceId);
    if (marketplaceItem) {
      setCategory(marketplaceItem.category);
      setSearch('');
      window.requestAnimationFrame(() => {
        document.getElementById(`market-item-${marketplaceItem.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      return;
    }

    if (item.id.startsWith('calc-') && item.category === 'seed') {
      const seed = seeds.find(({ id }) => id === item.id.slice(5));
      if (seed) {
        scrollToCalculator(seed);
        return;
      }
    }

    if (item.id.startsWith('calc-') && item.category === 'fertilizer') {
      const fertilizer = fertilizers.find(({ id }) => id === item.id.slice(5));
      if (fertilizer) {
        jump('fertilizer-advisory');
        setDetails(fertilizer);
        return;
      }
    }

    jump('input-marketplace');
  }

  function advanceOrder(order: InputOrder) {
    if (!requireMarketAccess()) return;
    if (order.stage >= 3) return;
    const stage = order.stage + 1;
    const createdAt = new Date().toISOString();
    const messages = bn
      ? ['অর্ডার নিশ্চিত হয়েছে', 'পণ্য প্যাক ও ওজন যাচাই হয়েছে', order.delivery === 'pickup' ? 'স্থানীয় ডিলারে পিকআপের জন্য প্রস্তুত' : 'খামারে ডেলিভারির পথে', 'পণ্য গ্রহণ ও অর্ডার সম্পন্ন']
      : ['Order confirmed', 'Items packed & weight verified', order.delivery === 'pickup' ? 'Ready for local dealer pickup' : 'Out for farm-gate delivery', 'Delivered & order completed'];
    setSaved((old) => ({
      ...old,
      orders: old.orders.map((savedOrder) => savedOrder.id === order.id
        ? { ...savedOrder, stage, progress: [25, 50, 75, 100][stage], logs: [...savedOrder.logs, { stage, message: messages[stage], createdAt }] }
        : savedOrder),
    }));
    if (receipt?.id === order.id) {
      setReceipt((current) => current ? { ...current, stage, progress: [25, 50, 75, 100][stage], logs: [...current.logs, { stage, message: messages[stage], createdAt }] } : current);
    }
  }

  function printReceipt() {
    if (!requireMarketAccess()) return;
    document.documentElement.classList.add('print-input-receipt');
    const cleanup = () => document.documentElement.classList.remove('print-input-receipt');
    window.addEventListener('afterprint', cleanup, { once: true });
    window.print();
    window.setTimeout(cleanup, 1500);
  }

  async function copyReceipt(order: InputOrder) {
    if (!requireMarketAccess()) return;
    const detailsText = [
      `KrishiBondhu Input Receipt ${order.receiptNumber}`,
      `Tracking ID: ${order.trackingId}`,
      `Date: ${new Date(order.createdAt).toLocaleString()}`,
      `Customer: ${order.buyerName}`,
      `Location: ${order.location}`,
      `Fulfillment: ${order.delivery}`,
      ...order.items.map((item) => `${item.name} | ${item.category} | ${item.fromCalculator ? `From Calculator — ${item.calculatorSource}` : 'Direct Market'} | ${item.kgQuantity ?? item.quantity} ${item.unit} × ৳${item.price} = ৳${lineSubtotal(item)}`),
      `Subtotal: ৳${order.subtotal}`,
      `Delivery: ৳${order.deliveryFee}`,
      `Discount: ৳${order.discount}`,
      `Grand Total: ৳${order.total}`,
      `Payment: ${order.paymentMethod} — ${order.paymentStatus}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(detailsText);
      setCopiedReceipt('copied');
      window.setTimeout(() => setCopiedReceipt(null), 2500);
    } catch {
      setCopiedReceipt('failed');
      window.setTimeout(() => setCopiedReceipt(null), 2500);
    }
  }

  const jump = (id: string) => {
    if (id === 'input-orders' && !requireMarketAccess()) return;
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const matchingFertilizers = fertilizers.filter((item) => item.crops.includes(fertilizerCrop));
  const visibleItems = marketItems.filter((item) => (category === 'all' || item.category === category) && (`${item.name} ${item.nameBn}`.toLowerCase().includes(search.toLowerCase())));
  const fmt = (value: number) => `৳${value.toLocaleString(bn ? 'bn-BD' : 'en-BD', { maximumFractionDigits: 1 })}`;

  return <div className="space-y-6">
    <SectionTitle eyebrow={bn ? 'বীজ ও সার · স্থানীয় গাইড' : 'SEEDS & FERTILIZER · LOCAL GUIDE'} title={bn ? 'বীজ, সার ও কৃষি উপকরণ' : 'Seeds, Fertilizers & Farm Inputs'} subtitle={bn ? 'জমি ও অঞ্চলের উপযোগী বীজ, সারের পরিমাণ এবং বাজারের উপকরণ এক জায়গায়।' : 'Region-based seed advice, fertilizer planning and farm inputs in one place.'} action={<SmallTag tone="green"><BadgeCheck size={12} />{bn ? 'স্থানীয় ডেমো' : 'Local demo'}</SmallTag>} />
    {storageError&&<p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs leading-5 text-rose-800">{bn?'অর্ডার ও ঝুড়ির তথ্য ব্রাউজারে সংরক্ষণ করা যায়নি। স্টোরেজ খালি করে আবার চেষ্টা করুন।':'Could not save your cart or orders in browser storage. Free up storage and try again.'}</p>}

    <nav className="sticky top-[92px] z-30 flex gap-2 overflow-x-auto rounded-2xl border border-slate-200 bg-white/95 p-2 shadow-sm backdrop-blur" aria-label={bn ? 'মডিউল বিভাগ' : 'Module sections'}>
      {[['seed-advisory',bn?'বীজ পরামর্শ':'Seed Advisory'],['seed-calculator',bn?'বীজ ক্যালকুলেটর':'Seed Calculator'],['fertilizer-advisory',bn?'সার পরামর্শ':'Fertilizer Advisory'],['fertilizer-calculator',bn?'সার ক্যালকুলেটর':'Fertilizer Calculator'],['input-marketplace',bn?'উপকরণ বাজার':'Input Marketplace'],['input-orders',bn?'অর্ডার ট্র্যাক':'Input Orders & Live Tracker']].map(([id,label]) => <button key={id} type="button" onClick={() => jump(id)} className="shrink-0 rounded-xl px-3 py-2 text-xs font-extrabold text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-900">{label}</button>)}
    </nav>

    <section id="seed-advisory" className="scroll-mt-36 space-y-4">
      <SectionTitle title={bn?'জমি ও অঞ্চলে উপযোগী বীজ':'Land & Region-Based Seed Advisory'} subtitle={bn?'আপনার জমি ও অঞ্চলের তথ্য দিন; উপযুক্ত বীজ সাজানো হবে।':'Enter the farm profile to rank suitable Bangladesh seed varieties.'} />
      <Card className="p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="text-xs font-bold text-slate-700">{bn?'বিভাগ / জেলা':'Division / District'}<select value={saved.profile.region} onChange={(e)=>update({profile:{...saved.profile,region:e.target.value as SeedRegion}})} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">{(['Dhaka','Rajshahi','Rangpur','Sylhet','Barishal','Khulna','Chattogram','Mymensingh'] as SeedRegion[]).map((region)=><option key={region}>{region}</option>)}</select></label>
          <label className="text-xs font-bold text-slate-700">{bn?'জমির উচ্চতা':'Land Elevation'}<select value={saved.profile.elevation} onChange={(e)=>update({profile:{...saved.profile,elevation:e.target.value as Elevation}})} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"><option value="high">{bn?'উঁচু জমি':'Highland'}</option><option value="medium">{bn?'মাঝারি উঁচু':'Medium Highland'}</option><option value="low">{bn?'নিচু জমি':'Lowland'}</option></select></label>
          <label className="text-xs font-bold text-slate-700">{bn?'মাটির ধরন':'Soil Type'}<select value={saved.profile.soil} onChange={(e)=>update({profile:{...saved.profile,soil:e.target.value as Soil}})} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"><option value="loamy">{bn?'দোআঁশ':'Loamy'}</option><option value="clayey">{bn?'এঁটেল':'Clayey'}</option><option value="sandy">{bn?'বেলে-দোআঁশ':'Sandy Loam'}</option><option value="saline">{bn?'লবণাক্ত / উপকূলীয়':'Saline / Coastal'}</option></select></label>
          <label className="text-xs font-bold text-slate-700">{bn?'সেচ':'Irrigation'}<select value={saved.profile.irrigation} onChange={(e)=>update({profile:{...saved.profile,irrigation:e.target.value as Irrigation}})} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"><option value="irrigated">{bn?'সেচযোগ্য':'Irrigated'}</option><option value="rainfed">{bn?'বৃষ্টিনির্ভর':'Rainfed'}</option></select></label>
          <label className="text-xs font-bold text-slate-700">{bn?'মৌসুম':'Growing Season'}<select value={saved.profile.season} onChange={(e)=>update({profile:{...saved.profile,season:e.target.value as Season}})} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"><option value="rabi">Rabi</option><option value="kharif1">Kharif-1</option><option value="kharif2">Kharif-2</option></select></label>
        </div>
      </Card>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rankedSeeds.slice(0,6).map(({seed,score}) => <Card key={seed.id} className="p-4">
          <div className="flex items-start justify-between gap-3"><div><SmallTag tone={score>=8?'green':'slate'}>{score>=8?(bn?'উচ্চ মিল':'High match'):(bn?'উপযোগী':'Suitable')}</SmallTag><h3 className="mt-2 text-base font-extrabold text-slate-900">{bn?seed.nameBn:seed.name}</h3><p className="mt-1 text-xs text-slate-500">{bn?seed.cropBn:seed.crop}</p></div><div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-800"><Sprout size={22}/></div></div>
          <p className="mt-3 text-xs leading-5 text-slate-600">{bn?seed.reasonBn:seed.reason}</p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center"><div className="rounded-xl bg-slate-50 p-2"><p className="text-[10px] text-slate-400">{bn?'পাকা':'Maturity'}</p><p className="mt-1 text-xs font-extrabold">{seed.maturity} {bn?'দিন':'days'}</p></div><div className="rounded-xl bg-slate-50 p-2"><p className="text-[10px] text-slate-400">{bn?'অঙ্কুরোদগম':'Germination'}</p><p className="mt-1 text-xs font-extrabold">{seed.germination}%</p></div><div className="rounded-xl bg-slate-50 p-2"><p className="text-[10px] text-slate-400">{bn?'ফলন':'Yield'}</p><p className="mt-1 text-xs font-extrabold">{seed.yield} t/ha</p></div></div>
          <button type="button" onClick={()=>scrollToCalculator(seed)} className="mt-4 w-full rounded-xl bg-emerald-800 px-3 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-900">{bn?'বীজ ক্যালকুলেটরে যোগ করুন':'Add to Seed Calculator'} <ChevronDown size={14} className="-ml-1 inline rotate-[-90deg]"/></button>
        </Card>)}
      </div>
    </section>
    <section id="seed-calculator" className={`scroll-mt-36 space-y-4 rounded-3xl transition ${highlight?'ring-4 ring-emerald-200 ring-offset-4':''}`}>
      <SectionTitle title={bn?'বীজের প্রয়োজন ক্যালকুলেটর':'Seed Requirement Calculator'} subtitle={bn?'বীজের জাত ও জমির পরিমাণ দিয়ে প্রয়োজনীয় বীজ ও আনুমানিক খরচ হিসাব করুন।':'Estimate seed quantity and cost for the selected variety and land area.'} />
      <div className="grid gap-5 xl:grid-cols-[.9fr_1.1fr]">
        <Card className="p-4 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-bold text-slate-700">{bn?'ফসল':'Crop'}<select value={selectedSeed.crop} onChange={(e)=>{const seed=seeds.find((item)=>item.crop===e.target.value)??seeds[0];setFertilizerCrop(seed.crop);update({crop:seed.crop,seedId:seed.id});}} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">{Array.from(new Set(seeds.map((item)=>item.crop))).map((crop)=><option key={crop} value={crop}>{bn?seeds.find((seed)=>seed.crop===crop)?.cropBn??crop:crop}</option>)}</select></label>
            <label className="text-xs font-bold text-slate-700">{bn?'বীজের জাত':'Selected Seed Variety'}<select value={saved.seedId} onChange={(e)=>{const seed=seeds.find((item)=>item.id===e.target.value);if(seed){setFertilizerCrop(seed.crop);update({seedId:seed.id,crop:seed.crop});}}} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">{seeds.filter((seed)=>seed.crop===selectedSeed.crop).map((seed)=><option key={seed.id} value={seed.id}>{bn?seed.nameBn:seed.name}</option>)}</select></label>
            <label className="text-xs font-bold text-slate-700">{bn?'জমির পরিমাণ':'Land Area'}<input type="number" min="0.001" step="0.001" value={saved.landArea} onChange={(e)=>update({landArea:Math.max(.001,Number(e.target.value)||.001)})} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"/></label>
            <label className="text-xs font-bold text-slate-700">{bn?'জমির একক':'Land Unit'}<select value={saved.landUnit} onChange={(e)=>update({landUnit:e.target.value as LandUnit})} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"><option value="decimal">{bn?'শতক / শতাংশ / ডেসিমেল':'Shotok / Decimal'}</option><option value="katha">{bn?'কাঠা':'Katha'}</option><option value="bigha">{bn?'বিঘা':'Bigha'}</option><option value="acre">{bn?'একর':'Acre'}</option><option value="hectare">{bn?'হেক্টর':'Hectare'}</option></select></label>
            <label className="text-xs font-bold text-slate-700 sm:col-span-2">{bn?'মাটির উর্বরতা':'Soil Fertility'}<select value={saved.fertility} onChange={(e)=>update({fertility:e.target.value as Fertility})} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"><option value="standard">{bn?'সাধারণ':'Standard'}</option><option value="low">{bn?'কম উর্বরতা':'Low-Fertility Soil'}</option><option value="organic">{bn?'জৈব-সমৃদ্ধ':'Organic-Boosted'}</option></select></label>
          </div>
        </Card>
        <Card className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-extrabold uppercase tracking-wide text-emerald-700">{bn?'বীজের হিসাব':'Seed estimate'}</p><h3 className="mt-1 text-lg font-extrabold text-slate-900">{bn?selectedSeed.nameBn:selectedSeed.name}</h3></div><SmallTag tone="slate">{saved.landArea} {saved.landUnit} · {decimals.toFixed(2)} {bn?'ডেসিমেল':'decimals'}</SmallTag></div>
          <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50 p-4"><p className="text-xs font-bold text-emerald-700">{bn?'আনুমানিক প্রয়োজনীয় বীজ':'Estimated seed required'}</p><p className="mt-1 text-2xl font-extrabold text-emerald-950">{seedKg.toFixed(2)} kg</p><p className="mt-1 text-xs text-slate-600">{bn?'বীজের আনুমানিক খরচ':'Estimated seed cost'}: {fmt(seedCost)}</p><button type="button" onClick={()=>{const item:MarketItem={id:`calc-${selectedSeed.id}`,category:'seed',name:selectedSeed.name,nameBn:selectedSeed.nameBn,price:selectedSeed.pricePerKg,unit:'kg',stock:'In stock',stockBn:'মজুদ আছে'};addMarketItem(item,seedKg,true,seedKg)}} className="mt-3 rounded-xl bg-emerald-800 px-3 py-2 text-xs font-extrabold text-white hover:bg-emerald-900">{bn?'গণনাকৃত বীজ বাজারে যোগ করুন':'Add Calculated Seed to Market'}</button></div>
        </Card>
      </div>
      <Card className="p-4 sm:p-5">
        <div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-lime-50 text-lime-800"><Sprout size={20}/></span><div><h3 className="text-sm font-extrabold text-slate-900">{bn?'বীজ বপন ও চারা বড় করার নির্দেশনা':'Seed Sowing & Growing Instructions'}</h3><p className="mt-1 text-xs leading-5 text-slate-500">{bn?selectedSeed.cropBn:selectedSeed.crop} · {bn?selectedSeed.nameBn:selectedSeed.name}</p></div></div>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{seedGrowSteps.map(([title,description],index)=><li key={title} className="rounded-xl border border-slate-100 bg-slate-50 p-3"><span className="grid h-7 w-7 place-items-center rounded-full bg-emerald-700 text-xs font-extrabold text-white">{index+1}</span><h4 className="mt-2 text-xs font-extrabold text-slate-800">{title}</h4><p className="mt-1 text-[10px] leading-4 text-slate-500">{description}</p></li>)}</ol>
        <p className="mt-3 rounded-xl border border-amber-100 bg-amber-50 p-3 text-[10px] leading-4 text-amber-900">{bn?'বপনের হার ও দূরত্ব জাত, মৌসুম ও জমি অনুযায়ী বদলায়—বীজের প্যাকেট ও স্থানীয় কৃষি কর্মকর্তার পরামর্শ অনুসরণ করুন।':'Sowing rates and spacing vary by variety, season and field; follow the seed label and local extension guidance.'}</p>
      </Card>
    </section>
    <section id="fertilizer-advisory" className="scroll-mt-36 space-y-4">
      <SectionTitle title={bn?'ফসলভিত্তিক সার পরামর্শ':'Crop-Based Fertilizer Advisory'} subtitle={bn?'চাষের ফসল বেছে নিন এবং প্রয়োজনীয় সারের সংক্ষিপ্ত পরিচিতি দেখুন।':'Choose a planned crop and review concise fertilizer suggestions.'} />
      <Card className="p-4 sm:p-5">
        <label className="block max-w-md text-xs font-bold text-slate-700">{bn?'পরিকল্পিত ফসল':'Target Crop'}
          <select value={fertilizerCrop} onChange={(e)=>{setFertilizerCrop(e.target.value); update({crop:e.target.value});}} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
            {['Rice','Potato','Maize','Tomato','Chili','Wheat','Jute','Vegetables'].map((crop)=><option key={crop} value={crop}>{bn?({Rice:'ধান',Potato:'আলু',Maize:'ভুট্টা',Tomato:'টমেটো',Chili:'মরিচ',Wheat:'গম',Jute:'পাট',Vegetables:'সবজি'} as Record<string,string>)[crop]:crop}</option>)}
          </select>
        </label>
      </Card>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {matchingFertilizers.map((item)=><Card key={item.id} className="p-4">
          <div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-extrabold uppercase tracking-wide text-emerald-700">{bn?item.brandBn:item.brand}</p><h3 className="mt-1 text-sm font-extrabold text-slate-900">{fmt(item.pricePerKg)} / kg</h3></div><SmallTag tone="blue"><Calculator size={11}/>{bn?'সার':'Fertilizer'}</SmallTag></div>
          <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-xs font-bold leading-5 text-slate-600"><span className="text-slate-400">{bn?'উপযোগী':'Best for'}:</span> {bn?item.stageBn:item.stage}</p>
          <div className="mt-4 flex gap-2"><button type="button" onClick={()=>setDetails(item)} className="flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50">{bn?'পূর্ণ সারের বিবরণ':'View Full Fertilizer Details'}</button><button type="button" onClick={()=>{const market:MarketItem={id:`market-${item.id}`,category:'fertilizer',name:item.generic,nameBn:item.genericBn,price:item.pricePerKg,unit:'kg',stock:'In stock',stockBn:'মজুদ আছে'};addMarketItem(market);}} className="rounded-xl bg-emerald-800 px-3 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-900">{bn?'যোগ করুন':'Add'}</button></div>
        </Card>)}
      </div>
    </section>

    <section id="fertilizer-calculator" className="scroll-mt-36 space-y-4">
      <SectionTitle title={bn?'সার প্রয়োজন ক্যালকুলেটর':'Fertilizer Requirement Calculator'} subtitle={bn?'নির্বাচিত ফসল ও জমির জন্য সারের পরিমাণ ও আনুমানিক খরচ হিসাব করুন।':'Estimate fertilizer quantities and costs for the selected crop and land area.'} />
      <div className="grid gap-5 xl:grid-cols-[.8fr_1.2fr]">
        <Card className="p-4 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-bold text-slate-700 sm:col-span-2">{bn?'ফসল':'Target Crop'}<select value={fertilizerCrop} onChange={(e)=>{setFertilizerCrop(e.target.value);update({crop:e.target.value});}} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">{['Rice','Potato','Maize','Tomato','Chili','Wheat','Jute','Vegetables'].map((crop)=><option key={crop} value={crop}>{bn?({Rice:'ধান',Potato:'আলু',Maize:'ভুট্টা',Tomato:'টমেটো',Chili:'মরিচ',Wheat:'গম',Jute:'পাট',Vegetables:'সবজি'} as Record<string,string>)[crop]:crop}</option>)}</select></label>
            <label className="text-xs font-bold text-slate-700">{bn?'জমির পরিমাণ':'Land Area'}<input type="number" min="0.001" step="0.001" value={saved.landArea} onChange={(e)=>update({landArea:Math.max(.001,Number(e.target.value)||.001)})} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"/></label>
            <label className="text-xs font-bold text-slate-700">{bn?'জমির একক':'Land Unit'}<select value={saved.landUnit} onChange={(e)=>update({landUnit:e.target.value as LandUnit})} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"><option value="decimal">{bn?'শতক / শতাংশ / ডেসিমেল':'Shotok / Decimal'}</option><option value="katha">{bn?'কাঠা':'Katha'}</option><option value="bigha">{bn?'বিঘা':'Bigha'}</option><option value="acre">{bn?'একর':'Acre'}</option><option value="hectare">{bn?'হেক্টর':'Hectare'}</option></select></label>
            <label className="text-xs font-bold text-slate-700 sm:col-span-2">{bn?'মাটির উর্বরতা':'Soil Fertility'}<select value={saved.fertility} onChange={(e)=>update({fertility:e.target.value as Fertility})} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"><option value="standard">{bn?'সাধারণ':'Standard'}</option><option value="low">{bn?'কম উর্বরতা':'Low-Fertility Soil'}</option><option value="organic">{bn?'জৈব-সমৃদ্ধ':'Organic-Boosted'}</option></select></label>
          </div>
          <p className="mt-4 rounded-xl border border-amber-100 bg-amber-50 p-3 text-[10px] leading-4 text-amber-900">{bn?'এগুলো আনুমানিক ডেমো হিসাব; সার প্রয়োগের আগে মাটি পরীক্ষা ও স্থানীয় কৃষি কর্মকর্তার নির্দেশনা নিন।':'These are illustrative estimates; use soil testing and local extension recommendations before applying fertilizer.'}</p>
        </Card>
        <Card className="p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-extrabold uppercase tracking-wide text-emerald-700">{bn?'গণনাকৃত সারের পরিমাণ':'Calculated fertilizer requirements'}</p><h3 className="mt-1 text-lg font-extrabold text-slate-900">{bn?({Rice:'ধান',Potato:'আলু',Maize:'ভুট্টা',Tomato:'টমেটো',Chili:'মরিচ',Wheat:'গম',Jute:'পাট',Vegetables:'সবজি'} as Record<string,string>)[fertilizerCrop]:fertilizerCrop}</h3></div><SmallTag tone="slate">{saved.landArea} {saved.landUnit} · {decimals.toFixed(2)} {bn?'ডেসিমেল':'decimals'}</SmallTag></div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {fertilizerQuantities.map((item)=><div key={item.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3"><p className="text-xs font-extrabold text-slate-700">{item.name}</p><p className="mt-1 text-lg font-extrabold text-slate-900">{item.kg.toFixed(2)} kg</p><p className="mt-1 text-xs text-slate-500">{bn?'আনুমানিক খরচ':'Estimated cost'}: {fmt(item.kg*item.price)}</p><button type="button" onClick={()=>addMarketItem({id:`calc-${item.id}`,category:'fertilizer',name:item.name,nameBn:item.name,price:item.price,unit:'kg',stock:'In stock',stockBn:'মজুদ আছে'},item.kg,true,item.kg)} className="mt-3 text-xs font-extrabold text-emerald-800">{bn?'বাজারে যোগ করুন':'Add to Market'} →</button></div>)}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4"><div><p className="text-[10px] text-slate-500">{bn?'সারের মোট আনুমানিক খরচ':'Estimated fertilizer total'}</p><p className="text-xl font-extrabold text-emerald-900">{fmt(fertilizerCost)}</p></div><div className="flex flex-wrap gap-2"><button type="button" onClick={addFertilizerBundle} className="rounded-xl border border-emerald-200 bg-white px-4 py-3 text-xs font-extrabold text-emerald-800 hover:bg-emerald-50">{bn?'গণনাকৃত সার বাজারে যোগ করুন':'Add Calculated Fertilizers to Market'}</button>{fertilizerCrop===selectedSeed.crop&&<PrimaryButton onClick={addCalculatedBundle} className="rounded-xl">{bn?'বীজ ও সার একসাথে যোগ করুন':'Add Seed & Fertilizer Bundle'}</PrimaryButton>}</div></div>
        </Card>
      </div>
    </section>

    <Card className="p-4 sm:p-5">
      <div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-800"><Calculator size={19}/></span><div><h3 className="text-sm font-extrabold text-slate-900">{bn?'সার প্রয়োগের ধাপ':'How to Apply Fertilizers'}</h3><p className="mt-1 text-xs leading-5 text-slate-500">{bn?'পরিমাণ, সময় ও পদ্ধতি ফসল ও মাটিভেদে বদলায়; মাটি পরীক্ষা ও স্থানীয় সরকারি সুপারিশকে অগ্রাধিকার দিন।':'Rates, timing and placement vary by crop and soil; prioritize soil testing and local official recommendations.'}</p></div></div>
      <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{fertilizerApplySteps.map(([title,description],index)=><li key={title} className="rounded-xl border border-slate-100 bg-slate-50 p-3"><span className="grid h-7 w-7 place-items-center rounded-full bg-amber-600 text-xs font-extrabold text-white">{index+1}</span><h4 className="mt-2 text-xs font-extrabold text-slate-800">{title}</h4><p className="mt-1 text-[10px] leading-4 text-slate-500">{description}</p></li>)}</ol>
    </Card>

    <section id="input-marketplace" className="scroll-mt-36 space-y-4">
      <SectionTitle title={bn?'কৃষি উপকরণ বাজার':'Agri-Input Marketplace'} subtitle={bn?'বীজ, সার ও প্রয়োজনীয় কৃষি সরঞ্জাম বাছুন।':'Browse seeds, fertilizers and essential farming tools.'} />
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-2 overflow-x-auto rounded-xl bg-slate-100 p-1">
          {(['all','seed','fertilizer','tool'] as Category[]).map((tab)=><button key={tab} type="button" onClick={()=>setCategory(tab)} className={`shrink-0 rounded-lg px-3 py-2 text-xs font-extrabold ${category===tab?'bg-white text-emerald-900 shadow-sm':'text-slate-500'}`}>{tab==='all'?(bn?'সব':'All'):tab==='seed'?(bn?'বীজ':'Seeds'):tab==='fertilizer'?(bn?'সার':'Fertilizers'):(bn?'কৃষি সরঞ্জাম':'Farming Tools')}</button>)}
        </div>
        <label className="relative block md:w-72"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder={bn?'উপকরণ খুঁজুন':'Search inputs'} className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-500"/></label>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.3fr_.7fr]">
        <div className="grid gap-3 sm:grid-cols-2">
          {visibleItems.map((item)=><Card key={item.id} className="p-4">
            <div className="flex items-start justify-between gap-3"><div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-800">{item.category==='tool'?<PackageOpen size={21}/>:<Sprout size={21}/>}</div><SmallTag tone="green"><BadgeCheck size={11}/>{bn?item.stockBn:item.stock}</SmallTag></div>
            <h3 id={`market-item-${item.id}`} className="mt-3 text-sm font-extrabold text-slate-900">{bn?item.nameBn:item.name}</h3>
            <p className="mt-1 text-lg font-extrabold text-emerald-900">{fmt(item.price)} <span className="text-xs font-bold text-slate-400">/ {item.unit}</span></p>
            <button type="button" onClick={()=>addMarketItem(item)} className="mt-4 w-full rounded-xl bg-emerald-800 px-3 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-900"><ShoppingBag size={14} className="mr-1 inline"/>{bn?'ঝুড়িতে যোগ করুন':'Add to Basket'}</button>
          </Card>)}
        </div>
        <aside className="space-y-4">
          <Card className="p-4 sm:p-5">
            <div className="flex items-center justify-between"><h3 className="font-extrabold text-slate-900">{bn?'আপনার ঝুড়ি':'Your Basket'} <span className="text-emerald-700">({saved.cart.length})</span></h3><ShoppingBag size={18} className="text-emerald-700"/></div>
            <div className="mt-3 space-y-2 max-h-80 overflow-y-auto">
              {!saved.cart.length&&<p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400">{bn?'ঝুড়ি খালি':'Your basket is empty'}</p>}
              {saved.cart.map((item)=><div key={item.id} className="rounded-xl border border-slate-100 p-3">
                {item.fromCalculator&&<span className="mb-2 inline-flex rounded-full bg-sky-50 px-2 py-1 text-[10px] font-extrabold text-sky-700">{bn?'ক্যালকুলেটর থেকে':'From Calculator'} — {item.calculatorSource} · {item.kgQuantity?.toFixed(2)} kg</span>}
                <div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="text-xs font-extrabold text-slate-800">{bn?item.nameBn:item.name}</p><p className="mt-1 text-[10px] text-slate-400">{fmt(item.price)} / {item.unit}</p></div><button type="button" onClick={()=>removeCart(item.id)} aria-label="Remove" className="text-slate-400 hover:text-rose-600"><Trash2 size={14}/></button></div>
                <div className="mt-3 flex items-center justify-between"><div className="inline-flex items-center rounded-lg border border-slate-200"><button type="button" onClick={()=>changeCart(item.id,-1)} className="p-1.5 text-slate-500"><Minus size={13}/></button><span className="min-w-14 text-center text-xs font-extrabold">{item.quantity.toLocaleString(bn?'bn-BD':'en-BD',{maximumFractionDigits:2})} {item.unit}</span><button type="button" onClick={()=>changeCart(item.id,1)} className="p-1.5 text-emerald-700"><Plus size={13}/></button></div><strong className="text-sm text-slate-900">{fmt(lineSubtotal(item))}</strong></div>
              </div>)}
            </div>
            {!!saved.cart.length&&<>
              <fieldset className="mt-4"><legend className="mb-2 text-xs font-bold text-slate-700">{bn?'ডেলিভারি পদ্ধতি':'Delivery Method'}</legend><div className="grid grid-cols-2 gap-2"><label className={`cursor-pointer rounded-xl border p-3 text-xs font-bold ${delivery==='farm-gate'?'border-emerald-300 bg-emerald-50 text-emerald-900':'border-slate-200 text-slate-600'}`}><input type="radio" className="mr-1" checked={delivery==='farm-gate'} onChange={()=>setDelivery('farm-gate')}/>{bn?'খামারের বাইরে ডেলিভারি':'Farm-Gate Delivery'}</label><label className={`cursor-pointer rounded-xl border p-3 text-xs font-bold ${delivery==='pickup'?'border-emerald-300 bg-emerald-50 text-emerald-900':'border-slate-200 text-slate-600'}`}><input type="radio" className="mr-1" checked={delivery==='pickup'} onChange={()=>setDelivery('pickup')}/>{bn?'স্থানীয় ডিলার থেকে নেব':'Local Dealer Pickup'}</label></div></fieldset>
              <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs">
                <div className="flex justify-between gap-3"><span className="text-slate-500">{bn?'পণ্যের উপমোট':'Item subtotal'}</span><strong>{fmt(cartSubtotal)}</strong></div>
                <div className="flex justify-between gap-3"><span className="text-slate-500">{bn?'ডেলিভারি / হ্যান্ডলিং':'Delivery / handling'}</span><strong>{fmt(deliveryFee)}</strong></div>
                <div className="flex justify-between gap-3"><span className="text-slate-500">{bn?'ছাড়':'Discount'}</span><strong>−{fmt(cartDiscount)}</strong></div>
                <div className="flex justify-between gap-3 border-t border-dashed border-slate-200 pt-2 text-sm"><span className="font-extrabold text-slate-800">{bn?'সর্বমোট':'Grand total'}</span><strong className="text-lg text-emerald-900">{fmt(cartTotal)}</strong></div>
                <div className="mt-1 grid gap-2">
                  {saved.cart.map((item)=><button key={item.id} type="button" onClick={()=>visitMarketplaceItem(item)} className="w-full rounded-xl bg-emerald-800 px-4 py-3 text-left text-sm font-extrabold text-white transition hover:bg-emerald-900">{bn?'বাজারে দেখুন':'Visit in Marketplace'} — {bn?item.nameBn:item.name}</button>)}
                </div>
              </div>
            </>}
          </Card>
        </aside>
      </div>
      <section id="input-orders" className="scroll-mt-36 space-y-4">
        <SectionTitle title={bn?'ইনপুট অর্ডার ও লাইভ ট্র্যাকার':'Input Orders & Live Tracker'} subtitle={bn?'সক্রিয় ও আগের অর্ডারের রসিদ এবং ডেলিভারি অগ্রগতি দেখুন।':'Review receipts and track current or past input orders.'} />
        {!hasMarketAccess
          ? <Card className="flex flex-col items-start gap-3 p-6 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-slate-600">{bn?'অর্ডার ও ডেলিভারি ট্র্যাক করতে ক্রেতা বা কৃষক হিসেবে সাইন ইন করুন।':'Sign in as a Buyer or Farmer to view order and delivery tracking.'}</p><button type="button" onClick={onOpenAuth} className="rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-extrabold text-white">{bn?'সাইন ইন / নিবন্ধন':'Sign In / Register'}</button></Card>
          : !saved.orders.length
          ? <Card className="border-dashed p-6 text-center text-sm text-slate-500">{bn?'এখনও কোনো ইনপুট অর্ডার নেই।':'No input orders yet.'}</Card>
          : <div className="space-y-4">{saved.orders.map((order)=><InputOrderTracker key={order.id} order={order} lang={lang} formatMoney={fmt} onAdvance={advanceOrder} onViewReceipt={setReceipt} />)}</div>}
      </section>
    </section>

    <Modal open={!!details} onClose={()=>setDetails(null)} ariaLabelledBy="fertilizer-details-title">
      {details&&<>
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 p-5 sm:p-6">
          <div><SmallTag tone="green"><BadgeCheck size={12}/>{bn?'ব্র্যান্ড-নিরপেক্ষ তথ্য':'Brand-Independent Details'}</SmallTag><h3 id="fertilizer-details-title" className="mt-2 text-lg font-extrabold text-slate-900">{bn?details.genericBn:details.generic}</h3></div>
          <button type="button" onClick={()=>setDetails(null)} aria-label={bn?'বন্ধ করুন':'Close'} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50"><X size={18}/></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-4"><p className="text-[10px] font-bold text-slate-400">{bn?'নিউট্রিয়েন্ট / সূত্র':'Composition'}</p><p className="mt-1 text-sm font-extrabold">{details.composition}</p></div>
            <div className="rounded-xl bg-slate-50 p-4"><p className="text-[10px] font-bold text-slate-400">{bn?'প্রয়োগ পর্যায়':'Application Stages'}</p><p className="mt-1 text-xs leading-5">{bn?details.timingBn:details.timing}</p></div>
            <div className="rounded-xl bg-emerald-50 p-4 sm:col-span-2"><p className="text-[10px] font-bold text-emerald-700">{bn?'কীভাবে কাজ করে':'Agronomic Role'}</p><p className="mt-1 text-sm leading-6">{bn?details.roleBn:details.role}</p></div>
            <div className="rounded-xl border border-amber-100 bg-amber-50 p-4 sm:col-span-2"><p className="text-[10px] font-bold text-amber-800">{bn?'মাটি, মিশ্রণ ও সংরক্ষণ সতর্কতা':'Soil, Mixing & Storage Warnings'}</p><p className="mt-1 text-xs leading-5 text-amber-900">{bn?details.compatibilityBn:details.compatibility}</p></div>
          </div>
        </div>
      </>}
    </Modal>
    <Modal open={!!receipt} onClose={()=>setReceipt(null)} ariaLabel={bn?'অর্ডার রসিদ ও ট্র্যাকার':'Order receipt and tracker'} size="max-w-4xl" className="p-4 sm:p-6">
      {receipt&&<>
        <div className="mb-4 flex shrink-0 flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2"><CheckCircle2 size={20} className="text-emerald-700"/><h3 className="text-lg font-extrabold text-slate-900">{bn?'অর্ডার নিশ্চিত হয়েছে':'Order Confirmed'}</h3><SmallTag tone="green">{bn?'পেমেন্ট বাকি':'Payment pending'}</SmallTag></div>
          <button type="button" onClick={()=>setReceipt(null)} aria-label={bn?'বন্ধ করুন':'Close'} className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50"><X size={18}/></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="grid gap-4 lg:grid-cols-[1.05fr_.95fr]">
          <div id="input-order-receipt" className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="border-b border-dashed border-slate-300 pb-4">
              <p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-emerald-800">KrishiBondhu · {bn?'কৃষি উপকরণ অর্ডার রসিদ':'Agri-Input Order Receipt'}</p>
              <div className="mt-2 flex flex-wrap items-start justify-between gap-2"><div><h4 className="text-lg font-extrabold text-slate-950">{bn?'ডিজিটাল অর্ডার রসিদ':'Digital Order Receipt'}</h4><p className="mt-1 text-xs text-slate-500">{receipt.receiptNumber}</p></div><SmallTag tone={receipt.stage===3?'green':'amber'}>{receipt.stage===3?(bn?'সম্পন্ন':'Completed'):(bn?'প্রক্রিয়াধীন':'In progress')}</SmallTag></div>
              <p className="mt-2 text-xs font-bold text-emerald-800">{bn?'ট্র্যাকিং আইডি':'Tracking ID'}: {receipt.trackingId}</p>
            </div>
            <div className="grid gap-x-4 gap-y-3 border-b border-dashed border-slate-300 py-4 text-xs sm:grid-cols-2">
              <ReceiptField label={bn?'অর্ডারের তারিখ ও সময়':'Order Date & Time'} value={new Date(receipt.createdAt).toLocaleString(bn?'bn-BD':'en-BD')}/>
              <ReceiptField label={bn?'ক্রেতা':'Customer'} value={receipt.buyerName}/>
              <ReceiptField label={bn?'ডেলিভারি / পিকআপ ঠিকানা':'Delivery / Pickup Location'} value={receipt.location}/>
              <ReceiptField label={bn?'পূরণ পদ্ধতি':'Fulfillment Method'} value={bn?(receipt.delivery==='pickup'?'স্থানীয় ডিলার পিকআপ':'খামার-গেট ডেলিভারি'):(receipt.delivery==='pickup'?'Local Dealer Pickup':'Farm-Gate Delivery')}/>
              <ReceiptField label={bn?'পেমেন্ট পদ্ধতি':'Payment Method'} value={receipt.paymentMethod}/>
              <ReceiptField label={bn?'পেমেন্ট অবস্থা':'Payment Status'} value={receipt.paymentStatus}/>
            </div>
            <div className="overflow-x-auto py-4">
              <table className="w-full min-w-[560px] border-collapse text-left text-[11px]">
                <thead><tr className="border-b border-slate-200 text-slate-500"><th className="py-2 pr-2">{bn?'পণ্য':'Product'}</th><th className="py-2 pr-2">{bn?'ধরন / উৎস':'Category / Source'}</th><th className="py-2 pr-2 text-right">{bn?'পরিমাণ':'Quantity'}</th><th className="py-2 pr-2 text-right">{bn?'একক মূল্য':'Unit Price'}</th><th className="py-2 text-right">{bn?'মোট':'Subtotal'}</th></tr></thead>
                <tbody>{receipt.items.map((item,index)=><tr key={`${item.id}-${index}`} className="border-b border-slate-100 align-top"><td className="py-2 pr-2 font-bold text-slate-800">{bn?item.nameBn:item.name}</td><td className="py-2 pr-2 text-slate-500"><span className="block">{item.category==='seed'?(bn?'বীজ':'Seed'):item.category==='fertilizer'?(bn?'সার':'Fertilizer'):(bn?'কৃষি সরঞ্জাম':'Farming Tool')}</span><span className="mt-1 block text-[10px]">{item.fromCalculator?`${bn?'ক্যালকুলেটর থেকে':'From Calculator'} — ${item.calculatorSource ?? ''}`:(bn?'সরাসরি বাজার':'Direct Market')}</span></td><td className="py-2 pr-2 text-right">{(item.kgQuantity??item.quantity).toLocaleString(bn?'bn-BD':'en-BD',{maximumFractionDigits:2})} {item.unit==='kg'?'kg':item.unit==='piece'?'pcs':item.unit}</td><td className="py-2 pr-2 text-right">{fmt(item.price)} / {item.unit}</td><td className="py-2 text-right font-bold">{fmt(lineSubtotal(item))}</td></tr>)}</tbody>
              </table>
            </div>
            <div className="ml-auto max-w-xs space-y-2 border-t border-dashed border-slate-300 pt-3 text-xs">
              <ReceiptTotal label={bn?'পণ্যের উপমোট':'Itemized Subtotal'} value={fmt(receipt.subtotal)}/>
              <ReceiptTotal label={bn?'ডেলিভারি / হ্যান্ডলিং':'Delivery / Handling'} value={fmt(receipt.deliveryFee)}/>
              <ReceiptTotal label={bn?'ছাড়':'Discount'} value={`−${fmt(receipt.discount)}`}/>
              <ReceiptTotal label={bn?'সর্বমোট':'Grand Total'} value={fmt(receipt.total)} strong/>
            </div>
            <p className="mt-4 border-t border-dashed border-slate-300 pt-3 text-center text-[10px] text-slate-400">{bn?'ধন্যবাদ — আপনার কৃষি উপকরণের অর্ডারটি সংরক্ষিত হয়েছে।':'Thank you. Your agri-input order has been recorded.'}</p>
          </div>
          <InputOrderTracker order={receipt} lang={lang} formatMoney={fmt} onAdvance={advanceOrder} onViewReceipt={()=>{}} embedded/>
        </div>
        </div>
        <div className="mt-4 flex shrink-0 flex-wrap justify-end gap-2 print:hidden">
          <button type="button" onClick={()=>void copyReceipt(receipt)} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50"><ClipboardCopy size={15}/>{bn?'রসিদের তথ্য কপি করুন':'Copy Receipt Details'}</button>
          <button type="button" onClick={printReceipt} className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-900"><Printer size={15}/>{bn?'রসিদ প্রিন্ট / ডাউনলোড':'Print / Download Receipt'}</button>
          <button type="button" onClick={()=>setReceipt(null)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-extrabold text-slate-600 hover:bg-slate-50">{bn?'বন্ধ করুন':'Close'}</button>
          {copiedReceipt&&<span role="status" className={`self-center text-xs font-bold ${copiedReceipt==='copied'?'text-emerald-700':'text-rose-700'}`}>{copiedReceipt==='copied'?(bn?'রসিদের তথ্য কপি হয়েছে':'Receipt details copied'):(bn?'কপি করা যায়নি':'Could not copy receipt')}</span>}
        </div>
      </>}
    </Modal>
  </div>;
}

function ReceiptField({ label, value }: { label: string; value: string }) {
  return <div className="min-w-0"><p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">{label}</p><p className="mt-1 break-words font-bold text-slate-800">{value}</p></div>;
}

function ReceiptTotal({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return <div className={`flex justify-between gap-4 ${strong?'border-t border-slate-200 pt-2 text-sm font-extrabold text-emerald-900':'text-slate-600'}`}><span>{label}</span><span>{value}</span></div>;
}

function InputOrderTracker({
  order, lang, formatMoney, onAdvance, onViewReceipt, embedded = false,
}: {
  order: InputOrder;
  lang: Language;
  formatMoney: (amount: number) => string;
  onAdvance: (order: InputOrder) => void;
  onViewReceipt: (order: InputOrder) => void;
  embedded?: boolean;
}) {
  const bn = lang === 'bn';
  const stages = bn
    ? ['অর্ডার নিশ্চিত', 'পণ্য প্যাক ও ওজন যাচাই', order.delivery === 'pickup' ? 'ডিলার পিকআপের জন্য প্রস্তুত' : 'খামারে ডেলিভারির পথে', 'পণ্য গ্রহণ ও অর্ডার সম্পন্ন']
    : ['Order Confirmed', 'Items Packed & Weight Verified', order.delivery === 'pickup' ? 'Ready for Local Dealer Pickup' : 'Out for Farm-Gate Delivery', 'Delivered & Order Completed'];
  const date = (value: string) => new Date(value).toLocaleString(bn ? 'bn-BD' : 'en-BD', { dateStyle: 'medium', timeStyle: 'short' });

  return <Card className={`min-w-0 p-4 sm:p-5 ${embedded?'h-fit':''}`}>
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-emerald-700">{bn?'লাইভ ইনপুট অর্ডার ট্র্যাকার':'LIVE INPUT ORDER TRACKER'}</p><h3 className="mt-1 text-sm font-extrabold text-slate-900">{order.trackingId}</h3><p className="mt-1 text-[10px] text-slate-500">{bn?'রসিদ':'Receipt'}: {order.receiptNumber}</p></div>
      <SmallTag tone={order.stage===3?'green':order.stage===2?'blue':'amber'}>{order.stage===3?(bn?'সম্পন্ন':'Completed'):order.stage===2?(bn?'ডেলিভারি / পিকআপ':'Delivery / pickup'):(bn?'প্রক্রিয়াধীন':'In progress')}</SmallTag>
    </div>
    <div className="mt-4 grid grid-cols-4 gap-1" aria-label={`${order.progress}% complete`}>
      {stages.map((stage,index)=><div key={stage} className="min-w-0 text-center"><div className={`mx-auto grid h-7 w-7 place-items-center rounded-full text-[10px] font-extrabold ${index<=order.stage?'bg-emerald-700 text-white':'bg-slate-100 text-slate-400'}`}>{index<order.stage?<CheckCircle2 size={14}/>:index+1}</div><p className={`mt-1 line-clamp-2 text-[9px] leading-3 ${index<=order.stage?'font-bold text-emerald-900':'text-slate-400'}`}>{stage}</p></div>)}
    </div>
    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-lime-400 transition-all duration-700" style={{width:`${order.progress}%`}}/></div>
    {order.stage===2&&<div className="mt-4 rounded-xl border border-sky-100 bg-sky-50 p-3">
      <div className="flex items-center gap-2 text-xs font-extrabold text-sky-950"><Truck size={15}/>{order.delivery==='pickup'?(bn?'ডিলার পিকআপের জন্য প্রস্তুত':'Ready for dealer pickup'):(bn?'খামারে ডেলিভারির পথে':'Out for farm-gate delivery')}</div>
      <p className="mt-1 text-[10px] leading-4 text-sky-900/80"><MapPin size={11} className="mr-1 inline"/>{order.location} · {order.delivery==='pickup'?(bn?'আজ বিকেল ৪–৬টার মধ্যে সংগ্রহ করুন':'Pickup window today, 4–6 PM'):(bn?'আনুমানিক ১–২ ঘণ্টা':'Estimated arrival in 1–2 hours')}</p>
    </div>}
    <div className="mt-4 rounded-xl bg-slate-50 p-3">
      <div className="flex items-center justify-between gap-2"><p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500">{bn?'লাইভ কার্যকলাপ':'Live Status Log'}</p><span className="text-[10px] text-slate-400">{order.progress}%</span></div>
      <div className="mt-2 max-h-32 space-y-2 overflow-y-auto">
        {[...order.logs].reverse().map((entry,index)=><div key={`${entry.createdAt}-${index}`} className="flex gap-2 text-[10px] leading-4"><span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600"/><div className="min-w-0 flex-1"><p className="font-bold text-slate-700">{entry.message}</p><p className="text-slate-400">{date(entry.createdAt)}</p></div></div>)}
      </div>
    </div>
    <div className="mt-3 flex flex-wrap gap-2">
      {order.stage===2&&<button type="button" onClick={()=>onAdvance(order)} className="flex-1 rounded-xl bg-emerald-800 px-3 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-900">{bn?'অর্ডার গ্রহণ নিশ্চিত করুন':'Confirm Order Received'}</button>}
      {order.stage<3&&<button type="button" onClick={()=>onAdvance(order)} className="flex-1 rounded-xl border border-emerald-200 bg-white px-3 py-2.5 text-xs font-extrabold text-emerald-800 hover:bg-emerald-50">{bn?'পরবর্তী ট্র্যাকিং ধাপ দেখুন':'Simulate Next Tracking Stage'}</button>}
      {!embedded&&<button type="button" onClick={()=>onViewReceipt(order)} className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50"><ReceiptText size={13} className="mr-1 inline"/>{bn?'রসিদ':'Receipt'}</button>}
    </div>
  </Card>;
}

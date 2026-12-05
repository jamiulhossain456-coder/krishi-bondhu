import type { DiagnosisKey } from '../types';

export type CropType = 'rice' | 'potato' | 'tomato' | 'chili' | 'wheat' | 'mango';
export type AreaUnit = 'decimal' | 'katha' | 'bigha' | 'acre' | 'hectare';
export type LocalText = { en: string; bn: string };
export type DoseUnit = 'g' | 'ml' | 'none';
export type PesticideAmountUnit = 'ml' | 'l' | 'g' | 'kg';
export type VerifiedDosePerArea = { value: number; unit: PesticideAmountUnit; basis: AreaUnit };

export interface Treatment {
  id: string;
  name: string;
  type: LocalText;
  activeIngredient: string;
  doseMin: number;
  doseRecommended: number;
  doseMax: number;
  unit: DoseUnit;
  verifiedDosePerArea?: VerifiedDosePerArea;
  phiDays: number | null;
  repeat: LocalText;
  notes: LocalText;
}

export interface DiseaseRecord {
  id: DiagnosisKey;
  crop: CropType;
  cropName: LocalText;
  diseaseName: LocalText;
  pathogen: LocalText;
  organism: string;
  confidence: number;
  severity: number;
  foliage: number;
  urgency: LocalText;
  symptoms: LocalText[];
  triggers: LocalText[];
  prevention: LocalText;
  treatments: readonly Treatment[];
}

const noSpray = (id: string, name: string, notes: LocalText, repeat: LocalText): Treatment => ({
  id, name, type: { en: 'Non-chemical field practice', bn: 'রাসায়নিকবিহীন মাঠ ব্যবস্থাপনা' },
  activeIngredient: 'None', doseMin: 0, doseRecommended: 0, doseMax: 0, unit: 'none', phiDays: null, repeat, notes,
});

const mancozeb: Treatment = {
  id: 'mancozeb-75wp', name: 'Mancozeb 75% WP',
  type: { en: 'Contact fungicide · illustrative example', bn: 'সংস্পর্শ ছত্রাকনাশক · উদাহরণ' },
  activeIngredient: 'Mancozeb 75% WP', doseMin: 1.5, doseRecommended: 1.5, doseMax: 2, unit: 'g', phiDays: 7,
  repeat: { en: 'Only repeat if the registered label allows it; typical demo interval shown is 7–10 days.', bn: 'নিবন্ধিত লেবেল অনুমতি দিলেই পুনরায় প্রয়োগ করুন; ডেমো ব্যবধান ৭–১০ দিন।' },
  notes: { en: 'Example rate only. Check the exact crop, disease and formulation on the product label.', bn: 'শুধু উদাহরণ মাত্রা। পণ্যের লেবেলে নির্দিষ্ট ফসল, রোগ ও ফর্মুলেশন মিলিয়ে নিন।' },
};

const trichoderma: Treatment = {
  id: 'trichoderma-bio', name: 'Trichoderma-based biofungicide',
  type: { en: 'Biological fungicide · formulation varies', bn: 'জৈব ছত্রাকনাশক · ফর্মুলেশনভেদে মাত্রা বদলায়' },
  activeIngredient: 'Trichoderma spp.', doseMin: 2, doseRecommended: 2, doseMax: 5, unit: 'g', phiDays: null,
  repeat: { en: 'Follow the specific bio-product label; do not combine with incompatible fungicides.', bn: 'নির্দিষ্ট জৈব পণ্যের লেবেল মানুন; অসামঞ্জস্যপূর্ণ ছত্রাকনাশকের সঙ্গে মেশাবেন না।' },
  notes: { en: 'Illustrative range only; bio-product concentration and application route vary widely.', bn: 'শুধু উদাহরণ পরিসর; জৈব পণ্যের ঘনত্ব ও প্রয়োগপদ্ধতি ভিন্ন হতে পারে।' },
};

const bacillus: Treatment = {
  id: 'bacillus-bio', name: 'Bacillus-based biofungicide',
  type: { en: 'Biological fungicide · formulation varies', bn: 'জৈব ছত্রাকনাশক · ফর্মুলেশনভেদে মাত্রা বদলায়' },
  activeIngredient: 'Bacillus spp.', doseMin: 2, doseRecommended: 2, doseMax: 5, unit: 'ml', phiDays: null,
  repeat: { en: 'Follow the exact product label for timing and interval; keep viable bio-products away from incompatible sprays.', bn: 'সময় ও ব্যবধানের জন্য পণ্যের লেবেল মানুন; অসামঞ্জস্যপূর্ণ স্প্রে থেকে জীবিত জৈব পণ্য আলাদা রাখুন।' },
  notes: { en: 'Illustrative range only. Use only a registered product labelled for this crop and use.', bn: 'শুধু উদাহরণ পরিসর। এ ফসল ও ব্যবহারের জন্য নিবন্ধিত পণ্যই ব্যবহার করুন।' },
};

const tricyclazole: Treatment = {
  id: 'tricyclazole-75wp', name: 'Tricyclazole 75% WP',
  type: { en: 'Systemic fungicide · illustrative example', bn: 'সিস্টেমিক ছত্রাকনাশক · উদাহরণ' },
  activeIngredient: 'Tricyclazole 75% WP', doseMin: 0.6, doseRecommended: 0.6, doseMax: 0.8, unit: 'g', phiDays: 14,
  repeat: { en: 'A repeat after 7–10 days is shown for demonstration only; follow the registered label.', bn: '৭–১০ দিন পর পুনঃপ্রয়োগ শুধু ডেমোর উদাহরণ; নিবন্ধিত লেবেল অনুসরণ করুন।' },
  notes: { en: 'Illustrative range only; verify crop registration, rate and harvest interval on the exact pack.', bn: 'শুধু উদাহরণ পরিসর; নির্দিষ্ট প্যাকেটে ফসলের নিবন্ধন, মাত্রা ও ফসল তোলার বিরতি যাচাই করুন।' },
};

const propiconazole: Treatment = {
  id: 'propiconazole-25ec', name: 'Propiconazole 25% EC',
  type: { en: 'Systemic fungicide · illustrative example', bn: 'সিস্টেমিক ছত্রাকনাশক · উদাহরণ' },
  activeIngredient: 'Propiconazole 25% EC', doseMin: 0.5, doseRecommended: 0.5, doseMax: 1, unit: 'ml', phiDays: 14,
  repeat: { en: 'Do not exceed the label maximum or permitted number of applications.', bn: 'লেবেলের সর্বোচ্চ মাত্রা বা অনুমোদিত প্রয়োগসংখ্যা অতিক্রম করবেন না।' },
  notes: { en: 'Illustrative range only; confirm the crop-specific label and resistance-management advice.', bn: 'শুধু উদাহরণ পরিসর; ফসল-নির্দিষ্ট লেবেল ও প্রতিরোধ ব্যবস্থাপনা পরামর্শ যাচাই করুন।' },
};

const copper: Treatment = {
  id: 'copper-oxychloride-50wp', name: 'Copper oxychloride 50% WP',
  type: { en: 'Contact protectant · illustrative example', bn: 'সংস্পর্শ প্রতিরোধক · উদাহরণ' },
  activeIngredient: 'Copper oxychloride 50% WP', doseMin: 2, doseRecommended: 2, doseMax: 2.5, unit: 'g', phiDays: 7,
  repeat: { en: 'Follow the crop label; avoid spraying in hot conditions or on stressed foliage.', bn: 'ফসলের লেবেল মানুন; গরমে বা দুর্বল পাতায় স্প্রে এড়িয়ে চলুন।' },
  notes: { en: 'Illustrative range only. Copper products can injure crops if misused or mixed incorrectly.', bn: 'শুধু উদাহরণ পরিসর। ভুল ব্যবহার বা মিশ্রণে তামাযুক্ত পণ্য ফসলের ক্ষতি করতে পারে।' },
};

const azoxystrobin: Treatment = {
  id: 'azoxystrobin-23sc', name: 'Azoxystrobin 23% SC',
  type: { en: 'Systemic fungicide · illustrative example', bn: 'সিস্টেমিক ছত্রাকনাশক · উদাহরণ' },
  activeIngredient: 'Azoxystrobin 23% SC', doseMin: 0.5, doseRecommended: 0.5, doseMax: 1, unit: 'ml', phiDays: 3,
  repeat: { en: 'Rotate mode of action only as permitted on the registered label; do not make repeated back-to-back sprays.', bn: 'নিবন্ধিত লেবেল অনুযায়ী কার্যপদ্ধতি ঘুরিয়ে ব্যবহার করুন; পরপর একই স্প্রে দেবেন না।' },
  notes: { en: 'Illustrative range only. Confirm crop registration, resistance limits and PHI on the exact product label.', bn: 'শুধু উদাহরণ পরিসর। পণ্যের লেবেলে ফসলের নিবন্ধন, প্রতিরোধসীমা ও PHI যাচাই করুন।' },
};

const cymoxanilMancozeb: Treatment = {
  id: 'cymoxanil-mancozeb', name: 'Cymoxanil 8% + Mancozeb 64% WP',
  type: { en: 'Systemic + contact fungicide · illustrative example', bn: 'সিস্টেমিক ও সংস্পর্শ ছত্রাকনাশক · উদাহরণ' },
  activeIngredient: 'Cymoxanil + Mancozeb', doseMin: 1.5, doseRecommended: 1.5, doseMax: 2, unit: 'g', phiDays: 7,
  repeat: { en: 'Use only at the label interval and within the maximum seasonal application count.', bn: 'শুধু লেবেল-নির্ধারিত ব্যবধানে ও মৌসুমের সর্বোচ্চ প্রয়োগসংখ্যার মধ্যে ব্যবহার করুন।' },
  notes: { en: 'Illustrative range only; verify the exact formulation and PHI locally before use.', bn: 'শুধু উদাহরণ পরিসর; ব্যবহারের আগে স্থানীয়ভাবে নির্দিষ্ট ফর্মুলেশন ও PHI যাচাই করুন।' },
};

const tebuconazole: Treatment = {
  id: 'tebuconazole-25ec', name: 'Tebuconazole 25% EC',
  type: { en: 'Systemic fungicide · illustrative example', bn: 'সিস্টেমিক ছত্রাকনাশক · উদাহরণ' },
  activeIngredient: 'Tebuconazole 25% EC', doseMin: 0.5, doseRecommended: 0.5, doseMax: 1, unit: 'ml', phiDays: 14,
  repeat: { en: 'Follow label interval and rotate modes of action to reduce resistance risk.', bn: 'প্রতিরোধের ঝুঁকি কমাতে লেবেলের ব্যবধান মানুন ও কার্যপদ্ধতি পরিবর্তন করুন।' },
  notes: { en: 'Illustrative range only; use only where the exact crop and disease appear on the local label.', bn: 'শুধু উদাহরণ পরিসর; স্থানীয় লেবেলে নির্দিষ্ট ফসল ও রোগ উল্লেখ থাকলেই ব্যবহার করুন।' },
};

const sanitation = noSpray('field-sanitation', 'Field sanitation & clean planting material',
  { en: 'Remove heavily infected debris safely, use clean planting material and avoid moving contaminated soil or tools between fields.', bn: 'আক্রান্ত অবশিষ্টাংশ নিরাপদে সরান, রোগমুক্ত রোপণ উপকরণ নিন এবং দূষিত মাটি বা যন্ত্র এক জমি থেকে অন্য জমিতে নেবেন না।' },
  { en: 'Inspect the field weekly and remove new infected material.', bn: 'সপ্তাহে একবার জমি দেখুন এবং নতুন আক্রান্ত অংশ সরান।' });

const vectorManagement = noSpray('vector-management', 'Whitefly exclusion & vector management',
  { en: 'Remove severely curled plants, use clean seedlings, install yellow sticky cards and conserve beneficial insects. These steps reduce spread; they do not cure infected plants.', bn: 'বেশি কুঁকড়ানো গাছ সরান, রোগমুক্ত চারা নিন, হলুদ আঠালো ফাঁদ দিন এবং উপকারী পোকা সংরক্ষণ করুন। এগুলো বিস্তার কমায়, আক্রান্ত গাছ সারায় না।' },
  { en: 'Check traps and new growth twice weekly; replace traps as needed.', bn: 'সপ্তাহে দুইবার ফাঁদ ও নতুন পাতা দেখুন; প্রয়োজনমতো ফাঁদ বদলান।' });

const balancedNitrogen = noSpray('balanced-nitrogen', 'Balanced nitrogen & water management',
  { en: 'Avoid excessive nitrogen, keep water movement appropriate for the crop and remove volunteer plants that can carry infection.', bn: 'অতিরিক্ত নাইট্রোজেন এড়িয়ে চলুন, ফসল অনুযায়ী পানি চলাচল রাখুন এবং রোগ বহনকারী স্বতঃস্ফূর্ত গাছ সরান।' },
  { en: 'Review crop growth and field drainage every week.', bn: 'প্রতি সপ্তাহে ফসলের বৃদ্ধি ও জমির পানি নিষ্কাশন দেখুন।' });

const noVirusCure = noSpray('viral-no-cure', 'No curative pesticide for viral leaf curl',
  { en: 'There is no pesticide that cures a plant already infected by a virus. Confirm the diagnosis with an extension officer before removing plants or treating vectors.', bn: 'ভাইরাসে আক্রান্ত গাছ সারানোর কোনো কীটনাশক নেই। গাছ সরানো বা বাহক পোকা দমনের আগে কৃষি কর্মকর্তার সঙ্গে রোগ নিশ্চিত করুন।' },
  { en: 'Monitor new growth twice weekly and act early on vector pressure.', bn: 'সপ্তাহে দুইবার নতুন পাতা দেখুন এবং বাহক পোকার চাপ বাড়লে দ্রুত ব্যবস্থা নিন।' });

const doseSteps = {
  en: {
    mix: 'Measure only after the product label confirms this crop and disease; use clean water and separate measuring tools.',
    timing: 'Spray in a cool, calm period (early morning or late afternoon). Do not spray before rain or in strong wind.',
    coverage: 'Cover both leaf surfaces evenly without runoff. Calibrate the sprayer with clean water first.',
    safety: 'Wear label-required gloves, mask/respirator, long sleeves and eye protection. Keep children, bystanders and livestock away; wash hands and clothing after use.',
  },
  bn: {
    mix: 'পণ্যের লেবেলে এই ফসল ও রোগ অনুমোদিত কিনা নিশ্চিত করে তবেই মাপুন; পরিষ্কার পানি ও আলাদা মাপার সরঞ্জাম নিন।',
    timing: 'ঠান্ডা ও বাতাস কম সময়ে (ভোরে বা বিকেলে) স্প্রে করুন। বৃষ্টি আসার আগে বা জোর বাতাসে স্প্রে নয়।',
    coverage: 'পানি গড়িয়ে পড়া ছাড়া পাতার দুই পাশ সমানভাবে ভিজান। আগে পরিষ্কার পানি দিয়ে স্প্রেয়ার ঠিক করুন।',
    safety: 'লেবেল-নির্ধারিত গ্লাভস, মাস্ক/রেসপিরেটর, লম্বা পোশাক ও চোখের সুরক্ষা পরুন। শিশু, মানুষ ও গবাদি পশু দূরে রাখুন; পরে হাত ও কাপড় ধুয়ে নিন।',
  },
} as const;

const treatments = {
  blast: [tricyclazole, mancozeb, trichoderma],
  brown: [mancozeb, propiconazole, trichoderma],
  bacterial: [noSpray('blb-seed', 'Clean seed & resistant variety', { en: 'Use certified clean seed and locally recommended resistant varieties. Do not retain seed from diseased fields.', bn: 'সনদপ্রাপ্ত রোগমুক্ত বীজ ও স্থানীয়ভাবে সুপারিশকৃত প্রতিরোধী জাত নিন। আক্রান্ত জমির বীজ রাখবেন না।' }, { en: 'Plan before the next planting; inspect the nursery regularly.', bn: 'পরবর্তী রোপণের আগে পরিকল্পনা করুন; বীজতলা নিয়মিত দেখুন।' }), balancedNitrogen, sanitation],
  lateBlight: [cymoxanilMancozeb, mancozeb, bacillus],
  earlyBlight: [mancozeb, azoxystrobin, trichoderma],
  leafCurl: [noVirusCure, vectorManagement, noSpray('clean-seedlings', 'Clean seedlings & reflective mulch', { en: 'Start with healthy seedlings and use reflective mulch or insect-proof nursery netting where practical to deter whitefly.', bn: 'সুস্থ চারা দিয়ে শুরু করুন এবং সম্ভব হলে সাদা মাছি ঠেকাতে প্রতিফলক মালচ বা পোকা-প্রতিরোধী নেট ব্যবহার করুন।' }, { en: 'Maintain exclusion and inspect leaves weekly.', bn: 'প্রতিরোধ ব্যবস্থা বজায় রাখুন এবং সাপ্তাহিক পাতা পরীক্ষা করুন।' })],
  anthracnose: [mancozeb, azoxystrobin, bacillus],
  wheatRust: [propiconazole, tebuconazole, trichoderma],
  mangoAnthracnose: [copper, mancozeb, bacillus],
} as const;

export const diseaseKnowledge: DiseaseRecord[] = [
  {
    id: 'rice', crop: 'rice', cropName: { en: 'Rice / Paddy', bn: 'ধান' }, diseaseName: { en: 'Rice blast', bn: 'ধানের ব্লাস্ট' },
    pathogen: { en: 'Fungal', bn: 'ছত্রাকজনিত' }, organism: 'Magnaporthe oryzae', confidence: 91, severity: 56, foliage: 18,
    urgency: { en: 'Act within 24–48 hours', bn: '২৪–৪৮ ঘণ্টার মধ্যে ব্যবস্থা নিন' },
    symptoms: [{ en: 'Spindle-shaped leaf spots with grey centres and brown margins.', bn: 'পাতায় ধূসর কেন্দ্র ও বাদামি কিনারাযুক্ত চোখের মতো দাগ।' }, { en: 'Neck or node lesions can cause white, empty panicles.', bn: 'গিঁট বা শীষের গোড়ায় দাগ হলে সাদা, দানাহীন শীষ হতে পারে।' }],
    triggers: [{ en: 'Long leaf-wetness periods, humid nights and temperatures around 20–28°C.', bn: 'দীর্ঘসময় পাতা ভেজা থাকা, আর্দ্র রাত ও প্রায় ২০–২৮°সে তাপমাত্রা।' }, { en: 'Excess nitrogen and crowded plants can increase risk.', bn: 'অতিরিক্ত নাইট্রোজেন ও ঘন গাছ ঝুঁকি বাড়াতে পারে।' }],
    prevention: { en: 'Avoid excess nitrogen, use clean seed and remove infected straw. Check neighbouring fields and seek confirmation before spraying.', bn: 'অতিরিক্ত নাইট্রোজেন এড়িয়ে চলুন, রোগমুক্ত বীজ নিন ও আক্রান্ত খড় সরান। পাশের জমি দেখুন এবং স্প্রের আগে রোগ নিশ্চিত করুন।' }, treatments: treatments.blast,
  },
  {
    id: 'rice-brown-spot', crop: 'rice', cropName: { en: 'Rice / Paddy', bn: 'ধান' }, diseaseName: { en: 'Rice brown spot', bn: 'ধানের বাদামি দাগ' },
    pathogen: { en: 'Fungal', bn: 'ছত্রাকজনিত' }, organism: 'Bipolaris oryzae', confidence: 86, severity: 42, foliage: 14,
    urgency: { en: 'Inspect and act this week', bn: 'এই সপ্তাহে পরীক্ষা ও ব্যবস্থা নিন' },
    symptoms: [{ en: 'Oval brown lesions with yellow halos on leaves; spots may also appear on grain.', bn: 'পাতায় হলুদ বলয়সহ ডিম্বাকার বাদামি দাগ; দানাতেও দাগ হতে পারে।' }, { en: 'Severe cases cause leaf drying and poor grain fill.', bn: 'তীব্র হলে পাতা শুকায় ও দানা অপুষ্ট হতে পারে।' }],
    triggers: [{ en: 'Nutrient-poor or drought-stressed soil and prolonged humidity.', bn: 'পুষ্টির ঘাটতি বা খরায় চাপে থাকা মাটি এবং দীর্ঘস্থায়ী আর্দ্রতা।' }, { en: 'Infected seed and crop residues may carry inoculum.', bn: 'আক্রান্ত বীজ ও ফসলের অবশিষ্টাংশে রোগজীবাণু থাকতে পারে।' }],
    prevention: { en: 'Use clean seed, balanced nutrients and sensible water management; remove infected residues after harvest.', bn: 'রোগমুক্ত বীজ, সুষম পুষ্টি ও যথাযথ পানি ব্যবস্থাপনা নিন; কাটার পর আক্রান্ত অবশিষ্টাংশ সরান।' }, treatments: treatments.brown,
  },
  {
    id: 'rice-bacterial-leaf-blight', crop: 'rice', cropName: { en: 'Rice / Paddy', bn: 'ধান' }, diseaseName: { en: 'Bacterial leaf blight', bn: 'ধানের ব্যাকটেরিয়াজনিত পাতা ঝলসানো' },
    pathogen: { en: 'Bacterial', bn: 'ব্যাকটেরিয়াজনিত' }, organism: 'Xanthomonas oryzae pv. oryzae', confidence: 82, severity: 62, foliage: 24,
    urgency: { en: 'Get local confirmation promptly', bn: 'দ্রুত স্থানীয়ভাবে রোগ নিশ্চিত করুন' },
    symptoms: [{ en: 'Water-soaked streaks begin at leaf tips or margins and turn straw-coloured.', bn: 'পাতার ডগা বা কিনারা থেকে পানিভেজা রেখা শুরু হয়ে খড়ের রঙ ধারণ করে।' }, { en: 'Yellow bacterial ooze may appear on fresh lesions in humid conditions.', bn: 'আর্দ্রতায় নতুন ক্ষত থেকে হলুদ ব্যাকটেরিয়ার রস দেখা যেতে পারে।' }],
    triggers: [{ en: 'Warm, humid weather, storm damage and standing water can favour spread.', bn: 'উষ্ণ-আর্দ্র আবহাওয়া, ঝড়ের ক্ষত ও জমে থাকা পানি বিস্তার বাড়াতে পারে।' }, { en: 'Excess nitrogen and contaminated tools increase risk.', bn: 'অতিরিক্ত নাইট্রোজেন ও দূষিত যন্ত্র ঝুঁকি বাড়ায়।' }],
    prevention: { en: 'There is no reliable curative spray. Use clean seed, avoid excess nitrogen, improve drainage and ask a DAE/extension officer to confirm before any pesticide use.', bn: 'নির্ভরযোগ্য নিরাময়কারী স্প্রে নেই। রোগমুক্ত বীজ নিন, অতিরিক্ত নাইট্রোজেন এড়িয়ে চলুন, পানি নিষ্কাশন করুন এবং কীটনাশকের আগে কৃষি কর্মকর্তার পরামর্শ নিন।' }, treatments: treatments.bacterial,
  },
  {
    id: 'potato', crop: 'potato', cropName: { en: 'Potato', bn: 'আলু' }, diseaseName: { en: 'Potato late blight', bn: 'আলুর লেট ব্লাইট' },
    pathogen: { en: 'Oomycete (fungus-like pathogen)', bn: 'ওমাইসিট (ছত্রাকসদৃশ জীবাণু)' }, organism: 'Phytophthora infestans', confidence: 94, severity: 68, foliage: 28,
    urgency: { en: 'Urgent — check the field today', bn: 'জরুরি — আজই জমি পরীক্ষা করুন' },
    symptoms: [{ en: 'Fast-spreading, water-soaked dark lesions; pale growth may appear beneath leaves in damp weather.', bn: 'দ্রুত ছড়ানো পানিভেজা কালচে ক্ষত; ভেজা আবহাওয়ায় পাতার নিচে ফ্যাকাশে আস্তরণ হতে পারে।' }, { en: 'Stems and tubers can also develop dark, firm rot.', bn: 'কাণ্ড ও আলুতেও শক্ত কালচে পচন হতে পারে।' }],
    triggers: [{ en: 'Cool, wet weather, persistent dew and poor air movement.', bn: 'ঠান্ডা-ভেজা আবহাওয়া, দীর্ঘক্ষণ শিশির ও বাতাস চলাচলের ঘাটতি।' }, { en: 'Volunteer potatoes and infected tubers can restart infection.', bn: 'স্বতঃস্ফূর্ত আলু ও আক্রান্ত বীজআলু থেকে সংক্রমণ আবার শুরু হতে পারে।' }],
    prevention: { en: 'Separate and safely destroy heavily infected plants; do not compost diseased foliage. Avoid overhead irrigation and inspect nearby fields.', bn: 'বেশি আক্রান্ত গাছ আলাদা করে নিরাপদে নষ্ট করুন; আক্রান্ত পাতা কম্পোস্টে দেবেন না। ওপর থেকে সেচ এড়িয়ে পাশের জমি দেখুন।' }, treatments: treatments.lateBlight,
  },
  {
    id: 'tomato-early-blight', crop: 'tomato', cropName: { en: 'Tomato', bn: 'টমেটো' }, diseaseName: { en: 'Tomato early blight', bn: 'টমেটোর আগাম ঝলসানো' },
    pathogen: { en: 'Fungal', bn: 'ছত্রাকজনিত' }, organism: 'Alternaria solani', confidence: 84, severity: 48, foliage: 16,
    urgency: { en: 'Inspect this week', bn: 'এই সপ্তাহে পরীক্ষা করুন' },
    symptoms: [{ en: 'Older leaves show brown, target-like rings with yellowing around lesions.', bn: 'পুরোনো পাতায় বাদামি গোলাকার বলয় ও ক্ষতের চারপাশে হলদে ভাব দেখা যায়।' }, { en: 'Dark lesions may form on stems and fruit near the stem end.', bn: 'কাণ্ড ও ফলের বোঁটার কাছে গাঢ় ক্ষত হতে পারে।' }],
    triggers: [{ en: 'Warm weather, leaf wetness and stressed plants.', bn: 'উষ্ণ আবহাওয়া, পাতা ভেজা থাকা ও চাপে থাকা গাছ।' }, { en: 'Infected debris and soil splash spread spores.', bn: 'আক্রান্ত অবশিষ্টাংশ ও মাটির ছিটায় স্পোর ছড়ায়।' }],
    prevention: { en: 'Remove lower infected leaves, mulch to reduce soil splash, rotate crops and avoid wetting foliage during irrigation.', bn: 'নিচের আক্রান্ত পাতা সরান, মাটির ছিটা কমাতে মালচ দিন, ফসল পাল্টান ও সেচে পাতা ভেজানো এড়িয়ে চলুন।' }, treatments: treatments.earlyBlight,
  },
  {
    id: 'tomato-leaf-curl', crop: 'tomato', cropName: { en: 'Tomato', bn: 'টমেটো' }, diseaseName: { en: 'Tomato leaf curl (viral complex)', bn: 'টমেটোর পাতা কুঁকড়ানো (ভাইরাসজনিত)' },
    pathogen: { en: 'Viral', bn: 'ভাইরাসজনিত' }, organism: 'Tomato leaf curl virus complex (field confirmation required)', confidence: 78, severity: 58, foliage: 21,
    urgency: { en: 'Confirm promptly; protect healthy seedlings', bn: 'দ্রুত নিশ্চিত করুন; সুস্থ চারা রক্ষা করুন' },
    symptoms: [{ en: 'Leaves curl upward, become smaller or leathery; plants may be stunted with shortened internodes.', bn: 'পাতা ওপরের দিকে কুঁকড়ে ছোট বা শক্ত হয়; গাছ খর্ব ও পর্বমধ্য ছোট হতে পারে।' }, { en: 'Symptoms alone cannot distinguish all viral, mite or herbicide injury.', bn: 'শুধু লক্ষণ দেখে ভাইরাস, মাইট বা আগাছানাশকের ক্ষতি সবসময় আলাদা করা যায় না।' }],
    triggers: [{ en: 'Whitefly vectors, infected seedlings and nearby host weeds can spread the virus.', bn: 'সাদা মাছি, আক্রান্ত চারা ও আশপাশের আগাছা ভাইরাস ছড়াতে পারে।' }, { en: 'Hot, dry conditions may increase vector pressure.', bn: 'গরম ও শুষ্ক আবহাওয়ায় বাহক পোকার চাপ বাড়তে পারে।' }],
    prevention: { en: 'No pesticide cures an infected plant. Confirm with an extension officer; remove severe cases carefully and protect clean seedlings from whiteflies.', bn: 'আক্রান্ত গাছ সারানোর কীটনাশক নেই। কৃষি কর্মকর্তার কাছে নিশ্চিত করুন; গুরুতর গাছ সাবধানে সরান এবং সুস্থ চারা সাদা মাছি থেকে রক্ষা করুন।' }, treatments: treatments.leafCurl,
  },
  {
    id: 'chili-anthracnose', crop: 'chili', cropName: { en: 'Chili', bn: 'মরিচ' }, diseaseName: { en: 'Chili anthracnose / fruit rot', bn: 'মরিচের অ্যানথ্রাকনোজ / ফল পচা' },
    pathogen: { en: 'Fungal', bn: 'ছত্রাকজনিত' }, organism: 'Colletotrichum spp.', confidence: 85, severity: 52, foliage: 19,
    urgency: { en: 'Remove diseased fruit promptly', bn: 'আক্রান্ত ফল দ্রুত সরান' },
    symptoms: [{ en: 'Sunken dark lesions on fruit, often with concentric rings or orange-pink spore masses in wet weather.', bn: 'ফলে দেবে যাওয়া কালচে ক্ষত; ভেজা আবহাওয়ায় বলয় বা কমলা-গোলাপি স্পোর দেখা যায়।' }, { en: 'Leaf or stem spots may occur, especially in dense canopies.', bn: 'ঘন গাছে পাতা বা কাণ্ডেও দাগ হতে পারে।' }],
    triggers: [{ en: 'Warm humid weather, rain splash and infected seed or crop residues.', bn: 'উষ্ণ আর্দ্র আবহাওয়া, বৃষ্টির ছিটা এবং আক্রান্ত বীজ বা অবশিষ্টাংশ।' }, { en: 'Repeated chili crops in the same field can maintain infection.', bn: 'একই জমিতে বারবার মরিচ করলে সংক্রমণ টিকে থাকতে পারে।' }],
    prevention: { en: 'Harvest and remove diseased fruit, use clean seed, avoid overhead watering and rotate away from chili for several seasons.', bn: 'আক্রান্ত ফল তুলে সরান, রোগমুক্ত বীজ নিন, ওপর থেকে সেচ এড়িয়ে কয়েক মৌসুম মরিচ ছাড়া অন্য ফসল নিন।' }, treatments: treatments.anthracnose,
  },
  {
    id: 'wheat-leaf-rust', crop: 'wheat', cropName: { en: 'Wheat', bn: 'গম' }, diseaseName: { en: 'Wheat leaf rust', bn: 'গমের পাতার মরিচা' },
    pathogen: { en: 'Fungal', bn: 'ছত্রাকজনিত' }, organism: 'Puccinia triticina', confidence: 80, severity: 44, foliage: 13,
    urgency: { en: 'Scout the crop this week', bn: 'এই সপ্তাহে ফসল পর্যবেক্ষণ করুন' },
    symptoms: [{ en: 'Small orange-brown powdery pustules scattered on leaves; severe infection yellows and dries foliage.', bn: 'পাতায় ছড়ানো ছোট কমলা-বাদামি গুঁড়ার মতো ফুসকুড়ি; তীব্র হলে পাতা হলুদ ও শুকায়।' }, { en: 'Rub a lesion gently on white tissue to check for rust-coloured spores.', bn: 'মরিচা রঙের স্পোর দেখতে ক্ষত সাদা কাগজে আলতো ঘষুন।' }],
    triggers: [{ en: 'Mild temperatures, dew and susceptible varieties.', bn: 'মৃদু তাপমাত্রা, শিশির ও সংবেদনশীল জাত।' }, { en: 'Dense crops and volunteer wheat can support disease carry-over.', bn: 'ঘন ফসল ও স্বতঃস্ফূর্ত গমে রোগ টিকে থাকতে পারে।' }],
    prevention: { en: 'Use locally recommended resistant varieties, remove volunteer wheat and confirm rust before considering a registered fungicide.', bn: 'স্থানীয়ভাবে সুপারিশকৃত প্রতিরোধী জাত নিন, স্বতঃস্ফূর্ত গম সরান এবং নিবন্ধিত ছত্রাকনাশকের আগে রোগ নিশ্চিত করুন।' }, treatments: treatments.wheatRust,
  },
  {
    id: 'mango-anthracnose', crop: 'mango', cropName: { en: 'Mango', bn: 'আম' }, diseaseName: { en: 'Mango anthracnose', bn: 'আমের অ্যানথ্রাকনোজ' },
    pathogen: { en: 'Fungal', bn: 'ছত্রাকজনিত' }, organism: 'Colletotrichum gloeosporioides species complex', confidence: 83, severity: 46, foliage: 15,
    urgency: { en: 'Prune and inspect before flowering or harvest', bn: 'ফুল বা কাটার আগে ছাঁটাই ও পরীক্ষা করুন' },
    symptoms: [{ en: 'Dark irregular lesions on leaves, flowers or fruit; blossom blight and fruit rot may develop.', bn: 'পাতা, মুকুল বা ফলে অনিয়মিত কালচে ক্ষত; ফুল ঝলসে যাওয়া ও ফল পচা হতে পারে।' }, { en: 'Lesions can expand rapidly during wet periods.', bn: 'ভেজা সময়ে ক্ষত দ্রুত বড় হতে পারে।' }],
    triggers: [{ en: 'Rain, high humidity, dense canopy and infected twigs or mummified fruit.', bn: 'বৃষ্টি, বেশি আর্দ্রতা, ঘন ছাউনি এবং আক্রান্ত ডাল বা শুকনো ফল।' }, { en: 'Warm wet flowering periods increase infection risk.', bn: 'ফুলের সময়ে উষ্ণ-ভেজা আবহাওয়া সংক্রমণ বাড়ায়।' }],
    prevention: { en: 'Prune for airflow, remove infected twigs and mummified fruit, and avoid wetting flowers. Respect the product label PHI before harvest.', bn: 'বাতাস চলাচলের জন্য ছাঁটাই করুন, আক্রান্ত ডাল ও শুকনো ফল সরান, ফুল ভেজাবেন না। কাটার আগে পণ্যের লেবেলের PHI মানুন।' }, treatments: treatments.mangoAnthracnose,
  },
];

export const cropTypes: { id: CropType | 'auto'; label: LocalText }[] = [
  { id: 'auto', label: { en: 'Auto-detect from image', bn: 'ছবি থেকে স্বয়ংক্রিয় শনাক্ত' } },
  { id: 'rice', label: { en: 'Rice / Paddy', bn: 'ধান' } },
  { id: 'potato', label: { en: 'Potato', bn: 'আলু' } },
  { id: 'tomato', label: { en: 'Tomato', bn: 'টমেটো' } },
  { id: 'chili', label: { en: 'Chili', bn: 'মরিচ' } },
  { id: 'wheat', label: { en: 'Wheat', bn: 'গম' } },
  { id: 'mango', label: { en: 'Mango', bn: 'আম' } },
];

export interface DiagnosisHistoryEntry {
  id: string;
  diseaseId: DiagnosisKey;
  area: number;
  unit: AreaUnit;
  filename: string | null;
  createdAt: string;
  treatmentId?: string;
  confidence?: number;
  severity?: number;
  foliage?: number;
}

export interface DiagnosisHistoryLoad {
  entries: DiagnosisHistoryEntry[];
  failed: boolean;
}

export const HISTORY_STORAGE_KEY = 'krishibondhu.crop-health-scans.v1';
export const WATER_LITRES_PER_BIGHA = 80;

export function getDisease(id: DiagnosisKey): DiseaseRecord {
  return diseaseKnowledge.find((disease) => disease.id === id) ?? diseaseKnowledge[0];
}

export function areaInDecimals(area: number, unit: AreaUnit): number {
  if (unit === 'decimal') return area;
  if (unit === 'katha') return area * 1.65;
  if (unit === 'bigha') return area * 33;
  if (unit === 'acre') return area * 100;
  return area * 247.11;
}

export function areaInBigha(area: number, unit: AreaUnit): number {
  return areaInDecimals(area, unit) / 33;
}

export function readDiagnosisHistory(storageKey = HISTORY_STORAGE_KEY): DiagnosisHistoryLoad {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return { entries: [], failed: false };
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { entries: [], failed: true };
    const entries = parsed.filter((entry): entry is DiagnosisHistoryEntry => {
      if (!entry || typeof entry !== 'object') return false;
      const item = entry as Partial<DiagnosisHistoryEntry>;
      return typeof item.id === 'string'
        && diseaseKnowledge.some((disease) => disease.id === item.diseaseId)
        && typeof item.area === 'number' && Number.isFinite(item.area) && item.area > 0
        && (item.unit === 'decimal' || item.unit === 'katha' || item.unit === 'bigha' || item.unit === 'acre' || item.unit === 'hectare')
        && (item.filename === null || typeof item.filename === 'string')
        && typeof item.createdAt === 'string'
        && (item.treatmentId === undefined || typeof item.treatmentId === 'string')
        && (item.confidence === undefined || (typeof item.confidence === 'number' && Number.isFinite(item.confidence)))
        && (item.severity === undefined || (typeof item.severity === 'number' && Number.isFinite(item.severity)))
        && (item.foliage === undefined || (typeof item.foliage === 'number' && Number.isFinite(item.foliage)));
    });
    return { entries, failed: entries.length !== parsed.length };
  } catch {
    return { entries: [], failed: true };
  }
}

export function writeDiagnosisHistory(history: DiagnosisHistoryEntry[], storageKey = HISTORY_STORAGE_KEY): void {
  localStorage.setItem(storageKey, JSON.stringify(history.slice(0, 20)));
}

export const diagnosisSamples: { diseaseId: DiagnosisKey; label: LocalText }[] = diseaseKnowledge.map((disease) => ({
  diseaseId: disease.id,
  label: disease.diseaseName,
}));

export function localize(text: LocalText, lang: 'en' | 'bn'): string {
  return text[lang];
}

export function diagnosisFromImageName(name: string, crop: CropType | 'auto'): DiagnosisKey | null {
  const normalized = name.toLowerCase().replace(/[_-]+/g, ' ');
  const cropMatch = cropTypes.find(({ id }) => id !== 'auto' && normalized.includes(id));
  const detectedCrop = crop !== 'auto' ? crop : cropMatch?.id;
  const explicitMatches: [RegExp, DiagnosisKey][] = [
    [/brown spot|brownspot/, 'rice-brown-spot'],
    [/bacterial|leaf blight|blb/, 'rice-bacterial-leaf-blight'],
    [/leaf curl|leafcurl|curl virus/, 'tomato-leaf-curl'],
    [/anthracnose|fruit rot/, detectedCrop === 'mango' ? 'mango-anthracnose' : 'chili-anthracnose'],
    [/early blight|alternaria/, 'tomato-early-blight'],
    [/late blight|phytophthora/, 'potato'],
    [/leaf rust|rust/, 'wheat-leaf-rust'],
    [/blast/, 'rice'],
  ];
  const explicit = explicitMatches.find(([pattern]) => pattern.test(normalized));
  if (explicit && (!/bacterial|leaf blight|blb/.test(explicit[0].source) || !detectedCrop || detectedCrop === 'rice')) return explicit[1];
  if (detectedCrop && detectedCrop !== 'auto') {
    return diseaseKnowledge.find((disease) => disease.crop === detectedCrop)?.id ?? null;
  }
  return null;
}

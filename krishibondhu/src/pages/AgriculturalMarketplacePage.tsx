import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgePercent,
  Bug,
  CheckCircle2,
  ChevronDown,
  CircleUserRound,
  Droplets,
  Leaf,
  Minus,
  Package,
  Plus,
  Search,
  ShieldCheck,
  ShoppingCart,
  SlidersHorizontal,
  Sprout,
  Star,
  Tractor,
  Trash2,
  Wheat,
  Wrench,
  X,
} from 'lucide-react';
import type { Language, DiagnosisKey } from '../types';
import { hasUserRole, type SessionUser } from '../lib/auth';
import { diseaseKnowledge, type AreaUnit, type CropType } from '../lib/cropDisease';
import {
  agriculturalProducts,
  formatMarketplacePrice,
  getRecommendedProducts,
  marketplaceCategories,
  type MarketplaceCategoryId,
  type MarketplaceProduct,
  type ProductRecommendationContext,
  type ProductVariant,
} from '../data/agriculturalProducts';

type Props = {
  lang: Language;
  currentUser: SessionUser | null;
  recommendation: ProductRecommendationContext | null;
  onClearRecommendation: () => void;
  onOpenAuth: () => void;
};

type MarketplaceView = 'catalog' | 'details' | 'cart' | 'checkout' | 'confirmation';
type CartLine = { productId: string; variantId: string; quantity: number };
type ProductIcon = typeof Wheat;

const categoryIcons: Record<MarketplaceCategoryId, ProductIcon> = {
  fertilizers: Wheat,
  seeds: Sprout,
  pesticides: Bug,
  tools: Wrench,
  irrigation: Droplets,
  machinery: Tractor,
  'plant-care': Leaf,
};

const categoryColors: Record<MarketplaceCategoryId, string> = {
  fertilizers: 'from-lime-100 to-emerald-50 text-emerald-800',
  seeds: 'from-amber-100 to-lime-50 text-lime-800',
  pesticides: 'from-rose-100 to-orange-50 text-rose-800',
  tools: 'from-slate-200 to-stone-100 text-slate-700',
  irrigation: 'from-sky-100 to-cyan-50 text-sky-800',
  machinery: 'from-orange-100 to-amber-50 text-orange-800',
  'plant-care': 'from-green-100 to-teal-50 text-teal-800',
};

const cropOptions: { id: CropType; en: string; bn: string }[] = [
  { id: 'rice', en: 'Rice', bn: 'ধান' },
  { id: 'potato', en: 'Potato', bn: 'আলু' },
  { id: 'tomato', en: 'Tomato', bn: 'টমেটো' },
  { id: 'chili', en: 'Chili', bn: 'মরিচ' },
  { id: 'wheat', en: 'Wheat', bn: 'গম' },
  { id: 'mango', en: 'Mango', bn: 'আম' },
];

const pageCopy = {
  en: {
    marketplace: 'Agricultural Marketplace',
    brandName: 'KrishiBondhu',
    searchPlaceholder: 'Search products, brands, crops, ingredients or diseases',
    search: 'Search',
    cart: 'Cart',
    account: 'Account',
    signIn: 'Sign in',
    guest: 'Guest',
    title: 'Agricultural Marketplace',
    subtitle: 'Agricultural essentials for every season — in one place.',
    demoBanner: 'DEMONSTRATION CATALOG · SAMPLE LISTINGS AND PRICES ONLY',
    bannerTitle: 'Everything your farm needs, in one place',
    bannerText: 'Browse sample seeds, crop care, tools and irrigation supplies.',
    shopNow: 'Shop now',
    categories: 'Shop by category',
    allCategories: 'All categories',
    subcategories: 'Explore subcategories',
    allInCategory: 'All in this category',
    featured: 'Featured products',
    bestSelling: 'Best-selling products',
    recommended: 'Recommended for farmers',
    newArrivals: 'New arrivals',
    popular: 'Popular agricultural supplies',
    productCatalog: 'All agricultural supplies',
    results: 'products',
    noResults: 'No products match these filters.',
    clearFilters: 'Clear filters',
    filters: 'Filters',
    brand: 'Brand',
    allBrands: 'All brands',
    priceRange: 'Price range (৳)',
    minPrice: 'Min',
    maxPrice: 'Max',
    productType: 'Product type',
    allTypes: 'All types',
    crop: 'Suitable crop',
    allCrops: 'All crops',
    target: 'Disease / pest',
    allTargets: 'All targets',
    availability: 'Demo availability',
    allAvailability: 'Any status',
    inStock: 'Available / limited',
    unavailable: 'Unavailable',
    sortBy: 'Sort by',
    popularSort: 'Popularity',
    priceLow: 'Price: Low to High',
    priceHigh: 'Price: High to Low',
    newest: 'Newest first',
    nameSort: 'Product name',
    details: 'View details',
    addToCart: 'Add to cart',
    added: 'Added',
    demo: 'Demo listing',
    demoPrice: 'Sample price',
    oldPrice: 'Was',
    availabilityLabel: 'Demo availability',
    available: 'Demo available',
    limited: 'Demo limited',
    notAvailable: 'Demo unavailable',
    rating: 'Demo rating',
    reviews: 'demo reviews',
    merchant: 'Sample merchant',
    detailsTitle: 'Product details',
    backToCatalog: 'Back to marketplace',
    brandLabel: 'Sample brand',
    categoryLabel: 'Category',
    packageSize: 'Package size',
    selectPackage: 'Choose a package',
    description: 'Description',
    specifications: 'Specifications',
    noSpecs: 'No verified technical specifications were supplied for this sample listing.',
    activeIngredients: 'Active ingredients shown in sample data',
    targetsLabel: 'Target disease / pest (demo association)',
    cropCompatibility: 'Crop compatibility (demo data)',
    use: 'Intended use',
    usageInstructions: 'Usage instructions',
    noInstructions: 'No verified usage instructions or application rates are supplied. Follow the locally registered product label.',
    safety: 'Safety information',
    safetyDefault: 'No safety claim is made for this sample listing. Check local registration and the complete product label before use.',
    quantity: 'Quantity',
    buyNow: 'Buy now (demo)',
    cartTitle: 'Your shopping cart',
    emptyCart: 'Your cart is empty.',
    continueShopping: 'Continue shopping',
    remove: 'Remove',
    subtotal: 'Subtotal',
    delivery: 'Estimated delivery charge',
    deliverySample: 'Sample charge',
    total: 'Estimated total',
    checkout: 'Proceed to demo checkout',
    checkoutTitle: 'Checkout demonstration',
    deliveryAddress: 'Delivery information',
    fullName: 'Full name',
    phone: 'Contact number',
    district: 'District',
    upazila: 'Upazila',
    address: 'Village / road / house details',
    placeOrder: 'Confirm demo order',
    checkoutDisclaimer: 'Frontend demonstration only. No order will be submitted, and no payment or real contact information is processed.',
    confirmation: 'Demo order confirmed',
    confirmationText: 'This is a local demonstration only. Nothing was submitted or charged.',
    orderId: 'Demo reference',
    orderSummary: 'Order summary',
    browseMore: 'Browse more products',
    clearRecommendation: 'Browse all products',
    recommendationTitle: 'Matching products for your diagnosis',
    recommendationText: 'Exact treatment-name matches from this demonstration catalog are shown below. This is not a product endorsement.',
    noRecommendation: 'No exact sample product match is available for this selected treatment. Browse the catalog, and confirm any product with a qualified local adviser.',
    recommendedMatch: 'Matched treatment',
    applicationAmount: 'Required application amount',
    applicationAmountUnavailable: 'No calculated application amount was passed from the calculator. Follow the exact registered product label.',
    landArea: 'Land area',
    dosageUsed: 'Dosage used',
    verifiedDoseSource: 'Verified local product-label dosage',
    manualDoseSource: 'User-provided label value (not independently verified)',
    packageQuantity: 'Calculated package quantity',
    packageQuantityUnavailable: 'No compatible package size was found; select a package manually.',
    requestedProductMissing: 'The exact product ID from the calculator is not available in this marketplace. No substitute was selected.',
    listingNotice: 'Sample product, merchant, price, rating and availability data. Not verified for sale.',
    promotionBadge: 'Season-ready supplies',
    demoOnly: 'Demo only',
    menu: 'Open filters',
  },
  bn: {
    marketplace: 'কৃষি বাজার',
    brandName: 'কৃষিবন্ধু',
    searchPlaceholder: 'পণ্য, ব্র্যান্ড, ফসল, উপাদান বা রোগ খুঁজুন',
    search: 'খুঁজুন',
    cart: 'কার্ট',
    account: 'অ্যাকাউন্ট',
    signIn: 'লগ ইন',
    guest: 'অতিথি',
    title: 'কৃষি বাজার',
    subtitle: 'প্রতিটি মৌসুমের কৃষি উপকরণ — এক জায়গায়।',
    demoBanner: 'ডেমো ক্যাটালগ · শুধু নমুনা পণ্য ও দাম',
    bannerTitle: 'কৃষিকাজের সব প্রয়োজন, এখন এক জায়গায়',
    bannerText: 'নমুনা বীজ, ফসল সুরক্ষা, সরঞ্জাম ও সেচ উপকরণ দেখুন।',
    shopNow: 'কেনাকাটা শুরু করুন',
    categories: 'বিভাগ অনুযায়ী দেখুন',
    allCategories: 'সব বিভাগ',
    subcategories: 'উপবিভাগ দেখুন',
    allInCategory: 'এই বিভাগের সব',
    featured: 'বিশেষ পণ্য',
    bestSelling: 'জনপ্রিয় বিক্রিত পণ্য',
    recommended: 'কৃষকের জন্য নমুনা বাছাই',
    newArrivals: 'নতুন পণ্য',
    popular: 'জনপ্রিয় কৃষি উপকরণ',
    productCatalog: 'সব কৃষি উপকরণ',
    results: 'টি পণ্য',
    noResults: 'এই ফিল্টারে কোনো পণ্য পাওয়া যায়নি।',
    clearFilters: 'ফিল্টার মুছুন',
    filters: 'ফিল্টার',
    brand: 'ব্র্যান্ড',
    allBrands: 'সব ব্র্যান্ড',
    priceRange: 'দামের সীমা (৳)',
    minPrice: 'সর্বনিম্ন',
    maxPrice: 'সর্বোচ্চ',
    productType: 'পণ্যের ধরন',
    allTypes: 'সব ধরন',
    crop: 'উপযোগী ফসল',
    allCrops: 'সব ফসল',
    target: 'রোগ / পোকা',
    allTargets: 'সব রোগ / পোকা',
    availability: 'ডেমো প্রাপ্যতা',
    allAvailability: 'সব অবস্থা',
    inStock: 'আছে / সীমিত',
    unavailable: 'নেই',
    sortBy: 'সাজান',
    popularSort: 'জনপ্রিয়তা',
    priceLow: 'দাম: কম থেকে বেশি',
    priceHigh: 'দাম: বেশি থেকে কম',
    newest: 'নতুন আগে',
    nameSort: 'পণ্যের নাম',
    details: 'বিস্তারিত দেখুন',
    addToCart: 'কার্টে যোগ করুন',
    added: 'যোগ হয়েছে',
    demo: 'ডেমো পণ্য',
    demoPrice: 'নমুনা দাম',
    oldPrice: 'আগে',
    availabilityLabel: 'ডেমো প্রাপ্যতা',
    available: 'ডেমোতে আছে',
    limited: 'ডেমোতে সীমিত',
    notAvailable: 'ডেমোতে নেই',
    rating: 'ডেমো রেটিং',
    reviews: 'টি ডেমো রিভিউ',
    merchant: 'নমুনা বিক্রেতা',
    detailsTitle: 'পণ্যের বিস্তারিত',
    backToCatalog: 'বাজারে ফিরুন',
    brandLabel: 'নমুনা ব্র্যান্ড',
    categoryLabel: 'বিভাগ',
    packageSize: 'প্যাকের আকার',
    selectPackage: 'প্যাক বাছুন',
    description: 'বিবরণ',
    specifications: 'পণ্যের বিবরণ',
    noSpecs: 'এই নমুনা পণ্যের জন্য যাচাইকৃত কারিগরি বিবরণ দেওয়া হয়নি।',
    activeIngredients: 'নমুনা তথ্যে থাকা সক্রিয় উপাদান',
    targetsLabel: 'লক্ষ্য রোগ / পোকা (ডেমো সংযোগ)',
    cropCompatibility: 'ফসল উপযোগিতা (ডেমো তথ্য)',
    use: 'ব্যবহারের ক্ষেত্র',
    usageInstructions: 'ব্যবহারের নির্দেশনা',
    noInstructions: 'যাচাইকৃত ব্যবহারবিধি বা প্রয়োগমাত্রা দেওয়া নেই। স্থানীয়ভাবে নিবন্ধিত পণ্যের লেবেল অনুসরণ করুন।',
    safety: 'নিরাপত্তা তথ্য',
    safetyDefault: 'এই নমুনা পণ্যের নিরাপত্তা সম্পর্কে কোনো দাবি করা হচ্ছে না। ব্যবহারের আগে স্থানীয় নিবন্ধন ও সম্পূর্ণ পণ্যের লেবেল যাচাই করুন।',
    quantity: 'পরিমাণ',
    buyNow: 'এখনই কিনুন (ডেমো)',
    cartTitle: 'আপনার কেনাকাটার কার্ট',
    emptyCart: 'আপনার কার্ট খালি।',
    continueShopping: 'কেনাকাটা চালিয়ে যান',
    remove: 'সরান',
    subtotal: 'উপমোট',
    delivery: 'আনুমানিক ডেলিভারি চার্জ',
    deliverySample: 'নমুনা চার্জ',
    total: 'আনুমানিক মোট',
    checkout: 'ডেমো চেকআউটে যান',
    checkoutTitle: 'চেকআউট ডেমো',
    deliveryAddress: 'ডেলিভারির তথ্য',
    fullName: 'পূর্ণ নাম',
    phone: 'যোগাযোগ নম্বর',
    district: 'জেলা',
    upazila: 'উপজেলা',
    address: 'গ্রাম / সড়ক / বাড়ির বিবরণ',
    placeOrder: 'ডেমো অর্ডার নিশ্চিত করুন',
    checkoutDisclaimer: 'শুধু ফ্রন্টএন্ড ডেমো। কোনো অর্ডার পাঠানো হবে না এবং পেমেন্ট বা প্রকৃত যোগাযোগের তথ্য প্রক্রিয়া করা হয় না।',
    confirmation: 'ডেমো অর্ডার নিশ্চিত হয়েছে',
    confirmationText: 'এটি শুধু স্থানীয় ডেমো। কিছু পাঠানো বা চার্জ করা হয়নি।',
    orderId: 'ডেমো রেফারেন্স',
    orderSummary: 'অর্ডারের সারাংশ',
    browseMore: 'আরও পণ্য দেখুন',
    clearRecommendation: 'সব পণ্য দেখুন',
    recommendationTitle: 'আপনার রোগ নির্ণয়ের সঙ্গে মেলা পণ্য',
    recommendationText: 'ডেমো ক্যাটালগে নির্বাচিত ব্যবস্থার সঙ্গে হুবহু মেলা পণ্য দেখানো হচ্ছে। এটি কোনো পণ্য ব্যবহারের সুপারিশ নয়।',
    noRecommendation: 'নির্বাচিত ব্যবস্থার সঙ্গে হুবহু মেলে এমন নমুনা পণ্য নেই। ক্যাটালগ দেখুন এবং কোনো পণ্য ব্যবহারের আগে স্থানীয় কৃষি বিশেষজ্ঞের পরামর্শ নিন।',
    recommendedMatch: 'মেলা ব্যবস্থা',
    applicationAmount: 'প্রয়োজনীয় প্রয়োগের পরিমাণ',
    applicationAmountUnavailable: 'ক্যালকুলেটর থেকে কোনো হিসাব করা প্রয়োগের পরিমাণ আসেনি। নির্দিষ্ট নিবন্ধিত পণ্যের লেবেল মানুন।',
    landArea: 'জমির পরিমাণ',
    dosageUsed: 'ব্যবহৃত মাত্রা',
    verifiedDoseSource: 'স্থানীয়ভাবে সংরক্ষিত যাচাইকৃত পণ্যের লেবেল মাত্রা',
    manualDoseSource: 'ব্যবহারকারীর দেওয়া লেবেল মাত্রা (স্বাধীনভাবে যাচাই করা হয়নি)',
    packageQuantity: 'হিসাব করা প্যাকের সংখ্যা',
    packageQuantityUnavailable: 'মিলযুক্ত প্যাকের আকার পাওয়া যায়নি; নিজে প্যাক নির্বাচন করুন।',
    requestedProductMissing: 'ক্যালকুলেটরে নির্বাচিত নির্দিষ্ট পণ্য-আইডি এই বাজারে নেই। কোনো বিকল্প পণ্য বাছা হয়নি।',
    listingNotice: 'পণ্য, বিক্রেতা, দাম, রেটিং ও প্রাপ্যতা নমুনা তথ্য; বিক্রির জন্য যাচাইকৃত নয়।',
    promotionBadge: 'মৌসুমের প্রস্তুতি',
    demoOnly: 'শুধু ডেমো',
    menu: 'ফিল্টার খুলুন',
  },
};

function getDefaultVariant(product: MarketplaceProduct): ProductVariant {
  return product.variants[0];
}

function getProductPrice(product: MarketplaceProduct): number {
  return getDefaultVariant(product).price;
}

function formatCrop(cropId: CropType, lang: Language): string {
  return cropOptions.find((crop) => crop.id === cropId)?.[lang] ?? cropId;
}

function formatAreaUnit(unit: AreaUnit, lang: Language): string {
  const labels = lang === 'bn'
    ? { decimal: 'শতক', katha: 'কাঠা', bigha: 'বিঘা', acre: 'একর', hectare: 'হেক্টর' }
    : { decimal: 'Decimal', katha: 'Katha', bigha: 'Bigha', acre: 'Acre', hectare: 'Hectare' };
  return labels[unit];
}

function ProductArtwork({ product, large = false }: { product: MarketplaceProduct; large?: boolean }) {
  const Icon = categoryIcons[product.category];
  return (
    <div
      role="img"
      aria-label={`${product.name.en} — sample product illustration`}
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${categoryColors[product.category]} ${large ? 'min-h-72 rounded-3xl' : 'h-36 rounded-t-2xl'}`}
    >
      <span className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/40" />
      <span className="absolute -bottom-12 -left-7 h-32 w-32 rounded-full bg-white/40" />
      <Icon aria-hidden="true" size={large ? 88 : 58} strokeWidth={1.4} className="relative drop-shadow-sm" />
      <span className="absolute bottom-3 left-3 rounded-full bg-white/80 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wide text-slate-600">
        Demo image
      </span>
    </div>
  );
}

function ProductCard({
  product,
  lang,
  copy,
  onOpen,
  onAdd,
}: {
  product: MarketplaceProduct;
  lang: Language;
  copy: (typeof pageCopy)[Language];
  onOpen: (product: MarketplaceProduct) => void;
  onAdd: (product: MarketplaceProduct) => void;
}) {
  const price = getProductPrice(product);
  const variant = getDefaultVariant(product);
  const category = marketplaceCategories.find((item) => item.id === product.category);
  const availability = product.availability === 'available' ? copy.available : product.availability === 'limited' ? copy.limited : copy.notAvailable;
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <button type="button" onClick={() => onOpen(product)} className="text-left">
        <ProductArtwork product={product} />
      </button>
      <div className="flex flex-1 flex-col p-3.5">
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="truncate text-[10px] font-bold uppercase tracking-wide text-emerald-800">{product.brand}</span>
          <span className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[9px] font-bold text-amber-800">{copy.demo}</span>
        </div>
        <button type="button" onClick={() => onOpen(product)} className="min-h-10 text-left text-sm font-extrabold leading-5 text-slate-900 hover:text-emerald-800">
          {product.name[lang]}
        </button>
        <p className="mt-1 line-clamp-2 min-h-9 text-[11px] leading-4 text-slate-500">{product.description[lang]}</p>
        <div className="mt-2 flex min-h-4 items-center justify-between gap-2 text-[10px] text-slate-500">
          <span className="truncate">{category?.name[lang]}</span>
          <span className="truncate">{variant.size[lang]}</span>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <span className="text-base font-black text-emerald-900">{formatMarketplacePrice(price, lang)}</span>
          {variant.compareAtPrice && <span className="text-xs text-slate-400 line-through">{formatMarketplacePrice(variant.compareAtPrice, lang)}</span>}
          {variant.compareAtPrice && <span className="rounded-full bg-rose-50 px-1.5 py-0.5 text-[9px] font-extrabold text-rose-700">{Math.round((1 - price / variant.compareAtPrice) * 100)}% off</span>}
        </div>
        <p className={`mt-1 text-[10px] font-semibold ${product.availability === 'unavailable' ? 'text-rose-700' : 'text-emerald-800'}`}>
          {copy.availabilityLabel}: {availability}
        </p>
        {product.demoRating && (
          <p className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-slate-500">
            <Star size={11} className="fill-amber-400 text-amber-500" />
            {product.demoRating.score} · {product.demoRating.reviewCount} {copy.reviews}
          </p>
        )}
        <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
          <button type="button" onClick={() => onOpen(product)} className="rounded-xl border border-emerald-200 px-2 py-2 text-[11px] font-extrabold text-emerald-900 transition hover:bg-emerald-50">
            {copy.details}
          </button>
          <button type="button" onClick={() => onAdd(product)} disabled={product.availability === 'unavailable'} className="rounded-xl bg-emerald-800 px-2 py-2 text-[11px] font-extrabold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-slate-300">
            {copy.addToCart}
          </button>
        </div>
      </div>
    </article>
  );
}

function ProductShelf({
  title,
  products,
  lang,
  copy,
  onOpen,
  onAdd,
}: {
  title: string;
  products: MarketplaceProduct[];
  lang: Language;
  copy: (typeof pageCopy)[Language];
  onOpen: (product: MarketplaceProduct) => void;
  onAdd: (product: MarketplaceProduct) => void;
}) {
  if (!products.length) return null;
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-black tracking-tight text-slate-900">{title}</h3>
        <span className="text-[10px] font-bold uppercase tracking-[.14em] text-slate-400">{copy.demoOnly}</span>
      </div>
      <div className="grid grid-flow-col auto-cols-[minmax(205px,1fr)] gap-3 overflow-x-auto pb-2 sm:auto-cols-[minmax(230px,1fr)] lg:grid-flow-row lg:grid-cols-4 lg:overflow-visible">
        {products.slice(0, 4).map((product) => (
          <ProductCard key={product.id} product={product} lang={lang} copy={copy} onOpen={onOpen} onAdd={onAdd} />
        ))}
      </div>
    </section>
  );
}

export default function AgriculturalMarketplacePage({
  lang,
  currentUser,
  recommendation,
  onClearRecommendation,
  onOpenAuth,
}: Props) {
  const c = pageCopy[lang];
  const hasMarketAccess = hasUserRole(currentUser, 'farmer') || hasUserRole(currentUser, 'buyer');
  const requireMarketAccess = () => {
    if (hasMarketAccess) return true;
    onOpenAuth();
    return false;
  };
  const [view, setView] = useState<MarketplaceView>('catalog');
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<MarketplaceCategoryId | null>(null);
  const [brandFilter, setBrandFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [cropFilter, setCropFilter] = useState<CropType | ''>('');
  const [targetFilter, setTargetFilter] = useState<DiagnosisKey | ''>('');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'unavailable'>('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'newest' | 'name'>('popular');
  const [showFilters, setShowFilters] = useState(false);
  const [showRecommendedOnly, setShowRecommendedOnly] = useState(Boolean(recommendation));
  const [cart, setCart] = useState<CartLine[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [detailQuantity, setDetailQuantity] = useState(1);
  const [requestedProductMissing, setRequestedProductMissing] = useState(false);
  const [customer, setCustomer] = useState({ name: '', phone: '', district: '', upazila: '', address: '' });
  const [lastOrder, setLastOrder] = useState<{ id: string; items: CartLine[]; subtotal: number } | null>(null);
  const catalogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!recommendation) return;
    setRequestedProductMissing(false);
    if (recommendation.productId) {
      const product = agriculturalProducts.find((item) => item.id === recommendation.productId && item.category === 'pesticides');
      setShowRecommendedOnly(false);
      setCategoryFilter(null);
      setBrandFilter('');
      setTypeFilter('');
      setCropFilter('');
      setTargetFilter('');
      setAvailabilityFilter('all');
      setMinPrice('');
      setMaxPrice('');
      setQuery('');
      if (!product || product.variants.length === 0) {
        setRequestedProductMissing(true);
        setView('catalog');
        return;
      }
      const variant = recommendation.packageVariantId
        ? product.variants.find((item) => item.id === recommendation.packageVariantId)
        : product.variants[0];
      if (!variant) {
        setRequestedProductMissing(true);
        setView('catalog');
        return;
      }
      setSelectedProductId(product.id);
      setSelectedVariantId(variant.id);
      setDetailQuantity(recommendation.packageQuantity && Number.isSafeInteger(recommendation.packageQuantity) && recommendation.packageQuantity > 0 ? recommendation.packageQuantity : 1);
      setView('details');
      return;
    }
    setShowRecommendedOnly(true);
    setCategoryFilter(null);
    setBrandFilter('');
    setTypeFilter('');
    setCropFilter('');
    setTargetFilter('');
    setAvailabilityFilter('all');
    setMinPrice('');
    setMaxPrice('');
    setQuery('');
    setView('catalog');
  }, [recommendation]);

  const recommendedProducts = useMemo(() => getRecommendedProducts(recommendation), [recommendation]);
  const selectedProduct = agriculturalProducts.find((product) => product.id === selectedProductId) ?? null;
  const selectedVariant = selectedProduct?.variants.find((variant) => variant.id === selectedVariantId) ?? selectedProduct?.variants[0] ?? null;
  const brands = useMemo(() => [...new Set(agriculturalProducts.map((product) => product.brand))].sort(), []);
  const productTypes = useMemo(() => {
    const types = new Map<string, { en: string; bn: string }>();
    agriculturalProducts.forEach((product) => types.set(product.productType.en, product.productType));
    return [...types.entries()].sort((a, b) => a[1][lang].localeCompare(b[1][lang]));
  }, [lang]);

  const cartItems = useMemo(() => cart.map((line) => {
    const product = agriculturalProducts.find((item) => item.id === line.productId);
    const variant = product?.variants.find((item) => item.id === line.variantId);
    return product && variant ? { ...line, product, variant } : null;
  }).filter((line): line is CartLine & { product: MarketplaceProduct; variant: ProductVariant } => line !== null), [cart]);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cartItems.reduce((sum, item) => sum + item.variant.price * item.quantity, 0);
  const deliveryCharge = cartItems.length ? 70 : 0;
  const filteredProducts = useMemo(() => {
    const source = showRecommendedOnly && recommendation ? recommendedProducts : agriculturalProducts;
    const needle = query.trim().toLocaleLowerCase();
    const items = source.filter((product) => {
      if (categoryFilter && product.category !== categoryFilter) return false;
      if (brandFilter && product.brand !== brandFilter) return false;
      if (typeFilter && product.productType.en !== typeFilter) return false;
      if (cropFilter && !product.cropIds.includes(cropFilter)) return false;
      if (targetFilter && !product.targetDiseaseIds?.includes(targetFilter)) return false;
      if (availabilityFilter === 'available' && product.availability === 'unavailable') return false;
      if (availabilityFilter === 'unavailable' && product.availability !== 'unavailable') return false;
      const price = getProductPrice(product);
      if (minPrice && price < Number(minPrice)) return false;
      if (maxPrice && price > Number(maxPrice)) return false;
      if (needle) {
        const targetTerms = (product.targetDiseaseIds ?? []).flatMap((id) => {
          const disease = diseaseKnowledge.find((entry) => entry.id === id);
          return disease ? [disease.diseaseName.en, disease.diseaseName.bn, disease.cropName.en, disease.cropName.bn] : [];
        });
        const searchText = [
          product.name.en, product.name.bn, product.brand, product.productType.en, product.productType.bn,
          product.description.en, product.description.bn, ...product.keywords, ...(product.activeIngredients ?? []),
          ...product.cropIds.flatMap((id) => cropOptions.find((crop) => crop.id === id) ? [cropOptions.find((crop) => crop.id === id)!.en, cropOptions.find((crop) => crop.id === id)!.bn] : []),
          ...targetTerms,
        ].join(' ').toLocaleLowerCase();
        if (!searchText.includes(needle)) return false;
      }
      return true;
    });
    return items.sort((a, b) => {
      if (sortBy === 'price-asc') return getProductPrice(a) - getProductPrice(b);
      if (sortBy === 'price-desc') return getProductPrice(b) - getProductPrice(a);
      if (sortBy === 'newest') return b.addedAt.localeCompare(a.addedAt);
      if (sortBy === 'name') return a.name[lang].localeCompare(b.name[lang]);
      return b.popularity - a.popularity;
    });
  }, [availabilityFilter, brandFilter, categoryFilter, cropFilter, lang, maxPrice, minPrice, query, recommendation, recommendedProducts, showRecommendedOnly, sortBy, targetFilter, typeFilter]);

  const resetFilters = () => {
    setCategoryFilter(null);
    setBrandFilter('');
    setTypeFilter('');
    setCropFilter('');
    setTargetFilter('');
    setAvailabilityFilter('all');
    setMinPrice('');
    setMaxPrice('');
    setQuery('');
    setSortBy('popular');
  };

  const addToCart = (product: MarketplaceProduct, variantId = product.variants[0].id, quantity = 1) => {
    if (!requireMarketAccess()) return;
    if (product.availability === 'unavailable') return;
    setCart((items) => {
      const existing = items.find((item) => item.productId === product.id && item.variantId === variantId);
      if (existing) return items.map((item) => item === existing ? { ...item, quantity: item.quantity + quantity } : item);
      return [...items, { productId: product.id, variantId, quantity }];
    });
  };

  const openDetails = (product: MarketplaceProduct) => {
    setSelectedProductId(product.id);
    setSelectedVariantId(product.variants[0].id);
    setDetailQuantity(1);
    setView('details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCategory = (categoryId: MarketplaceCategoryId | null) => {
    setShowRecommendedOnly(false);
    setCategoryFilter(categoryId);
    setTypeFilter('');
    setView('catalog');
    window.setTimeout(() => catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
  };

  const updateQuantity = (productId: string, variantId: string, amount: number) => {
    if (!requireMarketAccess()) return;
    setCart((items) => items.map((item) => item.productId === productId && item.variantId === variantId
      ? { ...item, quantity: Math.max(1, item.quantity + amount) }
      : item));
  };

  const removeFromCart = (productId: string, variantId: string) => {
    if (!requireMarketAccess()) return;
    setCart((items) => items.filter((item) => item.productId !== productId || item.variantId !== variantId));
  };

  const clearRecommendation = () => {
    setShowRecommendedOnly(false);
    setRequestedProductMissing(false);
    onClearRecommendation();
  };

  const handleCheckout = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!requireMarketAccess()) return;
    if (!cartItems.length) return;
    setLastOrder({
      id: `KB-DEMO-${Date.now().toString().slice(-6)}`,
      items: cartItems.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })),
      subtotal: cartSubtotal,
    });
    setCart([]);
    setView('confirmation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectCategory = (categoryId: MarketplaceCategoryId) => openCategory(categoryFilter === categoryId ? null : categoryId);

  return (
    <div className="space-y-6 animate-float-in">
      <header className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-soft">
        <div className="flex flex-col gap-4 border-b border-slate-100 px-4 py-4 sm:px-6 lg:flex-row lg:items-center">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-emerald-800 text-white"><Sprout size={24} /></div>
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[.16em] text-emerald-800">{c.brandName}</p>
              <h1 className="truncate text-lg font-black text-slate-900">{c.marketplace}</h1>
            </div>
          </div>
          <form onSubmit={(event) => { event.preventDefault(); setView('catalog'); catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} className="flex min-w-0 flex-1 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-100">
            <label htmlFor="marketplace-search" className="sr-only">{c.search}</label>
            <Search size={18} className="ml-3 mt-3.5 shrink-0 text-slate-400" />
            <input id="marketplace-search" value={query} onChange={(event) => { setQuery(event.target.value); setView('catalog'); }} placeholder={c.searchPlaceholder} className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400" />
            {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="px-2 text-slate-400 hover:text-slate-700"><X size={16} /></button>}
            <button type="submit" className="m-1 rounded-xl bg-emerald-800 px-4 text-sm font-extrabold text-white transition hover:bg-emerald-900">{c.search}</button>
          </form>
          <div className="flex items-center justify-between gap-2 lg:justify-end">
            <button type="button" onClick={currentUser ? undefined : onOpenAuth} aria-label={currentUser ? `${c.account}: ${currentUser.fullName}` : c.signIn} className="flex min-w-0 items-center gap-2 rounded-xl px-2 py-2 text-left transition hover:bg-slate-50">
              <CircleUserRound size={20} className="shrink-0 text-emerald-800" />
              <span className="max-w-28 truncate text-xs font-bold text-slate-700">{currentUser?.fullName ?? c.guest}</span>
            </button>
            <button type="button" onClick={() => setView('cart')} className="relative flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm font-extrabold text-emerald-900 transition hover:bg-emerald-100" aria-label={`${c.cart}: ${cartCount}`}>
              <ShoppingCart size={18} /> <span className="hidden sm:inline">{c.cart}</span>
              <span className="grid min-w-5 place-items-center rounded-full bg-emerald-800 px-1.5 py-0.5 text-[10px] text-white">{cartCount}</span>
            </button>
          </div>
        </div>
        {view === 'catalog' && (
          <div className="flex items-center gap-2 overflow-x-auto px-4 py-3 text-xs font-bold sm:px-6">
            <button type="button" onClick={() => openCategory(null)} className={`shrink-0 rounded-full px-3 py-2 transition ${!categoryFilter ? 'bg-emerald-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-emerald-50'}`}>{c.allCategories}</button>
            {marketplaceCategories.map((category) => (
              <button key={category.id} type="button" onClick={() => selectCategory(category.id)} className={`shrink-0 rounded-full px-3 py-2 transition ${categoryFilter === category.id ? 'bg-emerald-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-emerald-50'}`}>
                {category.name[lang]}
              </button>
            ))}
          </div>
        )}
      </header>

      {requestedProductMissing && <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">{c.requestedProductMissing}</div>}

      {view === 'catalog' && (
        <>
          {recommendation && showRecommendedOnly && (
            <section className="flex flex-col gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[.16em] text-emerald-800">{c.recommendationTitle}</p>
                <p className="mt-1 text-sm font-extrabold text-slate-900">{recommendation.cropName} · {recommendation.diseaseName}</p>
                <p className="mt-1 text-xs text-slate-600">{c.recommendedMatch}: {recommendation.treatmentName} ({recommendation.activeIngredient})</p>
                <p className="mt-2 max-w-3xl text-xs leading-5 text-slate-600">{c.recommendationText}</p>
              </div>
              <button type="button" onClick={clearRecommendation} className="shrink-0 rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-xs font-extrabold text-emerald-900 hover:bg-emerald-100">{c.clearRecommendation}</button>
            </section>
          )}

          {!showRecommendedOnly && !query && !categoryFilter && (
            <>
              <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-950 via-emerald-900 to-green-800 px-5 py-7 text-white sm:px-8 sm:py-9">
                <div className="absolute -right-6 -top-16 -z-10 h-64 w-64 rounded-full bg-lime-300/10 blur-2xl" />
                <div className="absolute -bottom-24 right-36 -z-10 h-64 w-64 rounded-full bg-emerald-300/10 blur-3xl" />
                <div className="grid gap-6 md:grid-cols-[minmax(0,1.3fr)_minmax(220px,.7fr)] md:items-center">
                  <div className="max-w-2xl">
                    <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[9px] font-black uppercase tracking-[.16em] text-lime-100">{c.promotionBadge}</span>
                    <h2 className="mt-4 text-2xl font-black leading-tight sm:text-4xl">{c.bannerTitle}</h2>
                    <p className="mt-3 max-w-xl text-sm leading-6 text-emerald-50/85">{c.bannerText}</p>
                    <button type="button" onClick={() => catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-black text-emerald-950 transition hover:-translate-y-0.5 hover:bg-lime-50">
                      {c.shopNow}<ArrowRight size={16} />
                    </button>
                    <p className="mt-4 text-[9px] font-bold uppercase tracking-[.13em] text-lime-100/80">{c.demoBanner}</p>
                  </div>
                  <div className="hidden items-center justify-center gap-3 md:flex" aria-hidden="true">
                    {[Wheat, Sprout, Tractor].map((Icon, index) => <div key={index} className={`grid h-20 w-20 place-items-center rounded-3xl border border-white/15 bg-white/10 text-lime-100 shadow-xl ${index === 1 ? '-mt-10' : 'mt-8'}`}><Icon size={34} strokeWidth={1.5} /></div>)}
                  </div>
                </div>
              </section>

              <section className="space-y-3">
                <div className="flex items-end justify-between gap-3">
                  <div><h2 className="text-xl font-black text-slate-900">{c.categories}</h2><p className="mt-1 text-xs text-slate-500">{lang === 'bn' ? 'প্রয়োজনীয় উপকরণ বিভাগ বেছে নিন' : 'Choose a category to explore agricultural supplies'}</p></div>
                  <span className="hidden text-[10px] font-bold uppercase tracking-[.15em] text-slate-400 sm:inline">{c.demoOnly}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
                  {marketplaceCategories.map((category) => {
                    const Icon = categoryIcons[category.id];
                    return (
                      <button key={category.id} type="button" onClick={() => openCategory(category.id)} className="group rounded-2xl border border-slate-200 bg-white p-3 text-left transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md">
                        <span className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${categoryColors[category.id]} transition group-hover:scale-105`}><Icon size={23} /></span>
                        <span className="mt-3 block text-xs font-extrabold leading-4 text-slate-900">{category.name[lang]}</span>
                        <span className="mt-1 block line-clamp-2 text-[10px] leading-4 text-slate-500">{category.description[lang]}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              <ProductShelf title={c.featured} products={agriculturalProducts.filter((product) => product.featured)} lang={lang} copy={c} onOpen={openDetails} onAdd={addToCart} />
              <ProductShelf title={c.bestSelling} products={agriculturalProducts.filter((product) => product.bestSeller)} lang={lang} copy={c} onOpen={openDetails} onAdd={addToCart} />
              <ProductShelf title={c.recommended} products={[...agriculturalProducts].sort((a, b) => b.popularity - a.popularity)} lang={lang} copy={c} onOpen={openDetails} onAdd={addToCart} />
              <ProductShelf title={c.newArrivals} products={[...agriculturalProducts].filter((product) => product.newArrival).sort((a, b) => b.addedAt.localeCompare(a.addedAt))} lang={lang} copy={c} onOpen={openDetails} onAdd={addToCart} />
            </>
          )}

          <div ref={catalogRef} className="scroll-mt-4 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[.16em] text-emerald-800">{c.demoBanner}</p>
                <h2 className="mt-1 text-xl font-black text-slate-900">{categoryFilter ? marketplaceCategories.find((category) => category.id === categoryFilter)?.name[lang] : c.productCatalog}</h2>
                <p className="mt-1 text-xs text-slate-500">{filteredProducts.length} {c.results} · {c.listingNotice}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => setShowFilters((open) => !open)} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 lg:hidden"><SlidersHorizontal size={15} />{c.menu}</button>
                <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600">
                  {c.sortBy}
                  <select value={sortBy} onChange={(event) => setSortBy(event.target.value as typeof sortBy)} className="max-w-40 bg-transparent text-xs font-bold text-slate-800 outline-none">
                    <option value="popular">{c.popularSort}</option>
                    <option value="price-asc">{c.priceLow}</option>
                    <option value="price-desc">{c.priceHigh}</option>
                    <option value="newest">{c.newest}</option>
                    <option value="name">{c.nameSort}</option>
                  </select>
                </label>
              </div>
            </div>
            {categoryFilter && marketplaceCategories.find((category) => category.id === categoryFilter) && (
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3">
                <span className="mr-1 text-[11px] font-extrabold text-slate-600">{c.subcategories}:</span>
                <button type="button" onClick={() => setTypeFilter('')} className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${!typeFilter ? 'bg-emerald-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-emerald-50'}`}>{c.allInCategory}</button>
                {marketplaceCategories.find((category) => category.id === categoryFilter)?.subcategories.map((subcategory) => (
                  <button key={subcategory.en} type="button" onClick={() => setTypeFilter(typeFilter === subcategory.en ? '' : subcategory.en)} className={`rounded-full px-3 py-1.5 text-[10px] font-bold transition ${typeFilter === subcategory.en ? 'bg-emerald-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-emerald-50'}`}>{subcategory[lang]}</button>
                ))}
              </div>
            )}

            <div className="grid gap-4 lg:grid-cols-[230px_minmax(0,1fr)]">
              <aside className={`${showFilters ? 'block' : 'hidden'} rounded-2xl border border-slate-200 bg-white p-4 lg:block`}>
                <div className="mb-4 flex items-center justify-between"><h3 className="font-black text-slate-900">{c.filters}</h3><button type="button" onClick={resetFilters} className="text-[10px] font-bold text-emerald-800 hover:underline">{c.clearFilters}</button></div>
                <div className="space-y-4">
                  <FilterSelect label={c.brand} value={brandFilter} onChange={setBrandFilter} allLabel={c.allBrands} options={brands.map((brand) => [brand, brand])} />
                  <div>
                    <label className="mb-1.5 block text-[11px] font-bold text-slate-600">{c.priceRange}</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input type="number" min="0" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} placeholder={c.minPrice} className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs outline-none focus:border-emerald-500" />
                      <input type="number" min="0" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} placeholder={c.maxPrice} className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs outline-none focus:border-emerald-500" />
                    </div>
                  </div>
                  <FilterSelect label={c.productType} value={typeFilter} onChange={setTypeFilter} allLabel={c.allTypes} options={productTypes.map(([id, type]) => [id, type[lang]])} />
                  <FilterSelect label={c.crop} value={cropFilter} onChange={(value) => setCropFilter(value as CropType | '')} allLabel={c.allCrops} options={cropOptions.map((crop) => [crop.id, crop[lang]])} />
                  <FilterSelect label={c.target} value={targetFilter} onChange={(value) => setTargetFilter(value as DiagnosisKey | '')} allLabel={c.allTargets} options={diseaseKnowledge.map((disease) => [disease.id, disease.diseaseName[lang]])} />
                  <FilterSelect label={c.availability} value={availabilityFilter} onChange={(value) => setAvailabilityFilter(value as typeof availabilityFilter)} allLabel={c.allAvailability} options={[['available', c.inStock], ['unavailable', c.unavailable]]} />
                </div>
              </aside>
              <div>
                {filteredProducts.length ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
                    {filteredProducts.map((product) => <ProductCard key={product.id} product={product} lang={lang} copy={c} onOpen={openDetails} onAdd={addToCart} />)}
                  </div>
                ) : (
                  <div className="grid min-h-56 place-items-center rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
                    <div><Package size={28} className="mx-auto text-slate-300" /><p className="mt-3 text-sm font-bold text-slate-700">{showRecommendedOnly && recommendation && !recommendedProducts.length ? c.noRecommendation : c.noResults}</p><button type="button" onClick={() => { resetFilters(); clearRecommendation(); }} className="mt-3 text-xs font-extrabold text-emerald-800 hover:underline">{c.clearFilters}</button></div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {view === 'details' && selectedProduct && selectedVariant && (
        <section className="space-y-4">
          <button type="button" onClick={() => setView('catalog')} className="inline-flex items-center gap-2 text-sm font-bold text-emerald-800 hover:text-emerald-950"><ArrowLeft size={16} />{c.backToCatalog}</button>
          <div className="grid gap-6 rounded-3xl border border-slate-200 bg-white p-4 shadow-soft sm:p-6 lg:grid-cols-[minmax(300px,.85fr)_minmax(0,1.15fr)]">
            <ProductArtwork product={selectedProduct} large />
            <div className="space-y-4">
              <div>
                <div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-black text-amber-800">{c.demo}</span><span className="text-[10px] font-semibold text-slate-500">{c.brandLabel}</span><span className="text-xs font-bold text-emerald-800">{selectedProduct.brand}</span></div>
                <h2 className="mt-3 text-2xl font-black leading-tight text-slate-900">{selectedProduct.name[lang]}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{selectedProduct.description[lang]}</p>
                {selectedProduct.demoRating && <p className="mt-2 flex items-center gap-1 text-xs font-bold text-slate-500"><Star size={13} className="fill-amber-400 text-amber-500" />{selectedProduct.demoRating.score} · {selectedProduct.demoRating.reviewCount} {c.reviews}</p>}
              </div>
              {recommendation?.productId === selectedProduct.id && <div role="note" className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-950">
                <p className="font-extrabold">{c.applicationAmount}</p>
                <p className="mt-1">{recommendation.applicationAmount && Number.isFinite(recommendation.applicationAmount.value)
                  ? `${recommendation.applicationAmount.value.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US')} ${recommendation.applicationAmount.unit}`
                  : c.applicationAmountUnavailable}</p>
                {recommendation.landArea !== undefined && recommendation.landUnit && <p className="mt-1">{c.landArea}: {recommendation.landArea.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US')} {formatAreaUnit(recommendation.landUnit, lang)}</p>}
                {recommendation.dosageUsed && <p className="mt-1">{c.dosageUsed}: {recommendation.dosageUsed.value.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-US')} {recommendation.dosageUsed.unit} / {formatAreaUnit(recommendation.dosageUsed.basis, lang)}</p>}
                {recommendation.dosageSource && <p className="mt-1">{recommendation.dosageSource === 'verified-label' ? c.verifiedDoseSource : c.manualDoseSource}</p>}
                {recommendation.packageQuantity && Number.isSafeInteger(recommendation.packageQuantity)
                  ? <p className="mt-1">{c.packageQuantity}: {recommendation.packageQuantity}</p>
                  : recommendation.applicationAmount && <p className="mt-1">{c.packageQuantityUnavailable}</p>}
              </div>}
              <div className="rounded-2xl bg-emerald-50 p-4">
                <p className="text-[10px] font-black uppercase tracking-wide text-emerald-800">{c.demoPrice}</p>
                <div className="mt-1 flex items-baseline gap-2"><span className="text-3xl font-black text-emerald-950">{formatMarketplacePrice(selectedVariant.price, lang)}</span>{selectedVariant.compareAtPrice && <span className="text-sm text-slate-400 line-through">{formatMarketplacePrice(selectedVariant.compareAtPrice, lang)}</span>}</div>
                <p className="mt-1 text-[10px] leading-4 text-emerald-900/70">{c.listingNotice}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><p className="mb-1.5 text-xs font-bold text-slate-600">{c.packageSize}</p><label htmlFor="product-variant" className="sr-only">{c.selectPackage}</label><select id="product-variant" value={selectedVariant.id} onChange={(event) => setSelectedVariantId(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-bold text-slate-800 outline-none focus:border-emerald-500">{selectedProduct.variants.map((variant) => <option key={variant.id} value={variant.id}>{variant.size[lang]} · {formatMarketplacePrice(variant.price, lang)}</option>)}</select></div>
                <div><p className="mb-1.5 text-xs font-bold text-slate-600">{c.quantity}</p><div className="flex h-[46px] items-center justify-between rounded-xl border border-slate-200 px-2"><button type="button" aria-label="Decrease quantity" onClick={() => setDetailQuantity((value) => Math.max(1, value - 1))} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-slate-100"><Minus size={15} /></button><span className="text-sm font-extrabold">{detailQuantity}</span><button type="button" aria-label="Increase quantity" onClick={() => setDetailQuantity((value) => value + 1)} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-slate-100"><Plus size={15} /></button></div></div>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs"><span className="rounded-full bg-slate-100 px-3 py-1.5 font-bold text-slate-700">{c.categoryLabel}: {marketplaceCategories.find((category) => category.id === selectedProduct.category)?.name[lang]}</span><span className="rounded-full bg-slate-100 px-3 py-1.5 font-bold text-slate-700">{c.availabilityLabel}: {selectedProduct.availability === 'available' ? c.available : selectedProduct.availability === 'limited' ? c.limited : c.notAvailable}</span></div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <button type="button" disabled={selectedProduct.availability === 'unavailable'} onClick={() => addToCart(selectedProduct, selectedVariant.id, detailQuantity)} className="flex-1 rounded-xl border border-emerald-700 px-4 py-3 text-sm font-extrabold text-emerald-900 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:border-slate-300 disabled:text-slate-400">{c.addToCart}</button>
                <button type="button" disabled={selectedProduct.availability === 'unavailable'} onClick={() => { if (!requireMarketAccess()) return; addToCart(selectedProduct, selectedVariant.id, detailQuantity); setView('checkout'); }} className="flex-1 rounded-xl bg-emerald-800 px-4 py-3 text-sm font-extrabold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-slate-300">{c.buyNow}</button>
              </div>
              <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-5 text-amber-950"><ShieldCheck size={15} className="mt-0.5 shrink-0" />{selectedProduct.safetyNotice?.[lang] ?? c.safetyDefault}</p>
            </div>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <InfoCard title={c.description}><p>{selectedProduct.description[lang]}</p><p className="mt-3"><strong>{c.use}:</strong> {selectedProduct.productType[lang]}</p></InfoCard>
            <InfoCard title={c.specifications}>{selectedProduct.specifications?.length ? <ul className="list-disc space-y-1 pl-5">{selectedProduct.specifications.map((spec) => <li key={spec.en}>{spec[lang]}</li>)}</ul> : <p>{c.noSpecs}</p>}</InfoCard>
            <InfoCard title={c.cropCompatibility}><p>{selectedProduct.cropIds.length ? selectedProduct.cropIds.map((crop) => formatCrop(crop, lang)).join(', ') : c.noSpecs}</p></InfoCard>
            {selectedProduct.targetDiseaseIds?.length ? <InfoCard title={c.targetsLabel}><p>{selectedProduct.targetDiseaseIds.map((id) => {
              const disease = diseaseKnowledge.find((entry) => entry.id === id);
              return disease?.diseaseName[lang] ?? id;
            }).join(', ')}</p></InfoCard> : null}
            <InfoCard title={selectedProduct.category === 'pesticides' ? c.activeIngredients : c.usageInstructions}>
              {selectedProduct.category === 'pesticides' && selectedProduct.activeIngredients?.length ? <p>{selectedProduct.activeIngredients.join(', ')}</p> : <p>{c.noInstructions}</p>}
            </InfoCard>
            <InfoCard title={c.safety}><p>{selectedProduct.safetyNotice?.[lang] ?? c.safetyDefault}</p></InfoCard>
          </div>
          <p className="rounded-xl bg-slate-100 px-4 py-3 text-[10px] leading-5 text-slate-600">{c.merchant}: {selectedProduct.merchant} · {c.listingNotice}</p>
        </section>
      )}

      {view === 'cart' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[.16em] text-emerald-800">{c.marketplace}</p><h2 className="mt-1 text-2xl font-black text-slate-900">{c.cartTitle}</h2></div><button type="button" onClick={() => setView('catalog')} className="text-xs font-extrabold text-emerald-800 hover:underline">{c.continueShopping}</button></div>
          {!cartItems.length ? <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center"><ShoppingCart size={30} className="mx-auto text-slate-300" /><p className="mt-3 font-bold text-slate-700">{c.emptyCart}</p><button type="button" onClick={() => setView('catalog')} className="mt-4 rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-extrabold text-white">{c.continueShopping}</button></div> : (
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
              <div className="space-y-3">
                {cartItems.map((item) => (
                  <article key={`${item.productId}:${item.variantId}`} className="grid grid-cols-[76px_minmax(0,1fr)] gap-3 rounded-2xl border border-slate-200 bg-white p-3 sm:grid-cols-[96px_minmax(0,1fr)_auto] sm:items-center sm:gap-4 sm:p-4">
                    <ProductArtwork product={item.product} />
                    <div className="min-w-0"><p className="text-[10px] font-bold text-emerald-800">{item.product.brand}</p><h3 className="truncate text-sm font-extrabold text-slate-900">{item.product.name[lang]}</h3><p className="mt-1 text-xs text-slate-500">{item.variant.size[lang]} · {formatMarketplacePrice(item.variant.price, lang)}</p><button type="button" onClick={() => removeFromCart(item.productId, item.variantId)} className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 hover:underline"><Trash2 size={12} />{c.remove}</button></div>
                    <div className="col-span-2 flex items-center justify-between sm:col-span-1 sm:flex-col sm:items-end sm:gap-3"><div className="flex items-center gap-2 rounded-xl border border-slate-200 p-1"><button type="button" aria-label="Decrease quantity" onClick={() => updateQuantity(item.productId, item.variantId, -1)} className="grid h-7 w-7 place-items-center rounded-lg hover:bg-slate-100"><Minus size={13} /></button><span className="min-w-5 text-center text-xs font-extrabold">{item.quantity}</span><button type="button" aria-label="Increase quantity" onClick={() => updateQuantity(item.productId, item.variantId, 1)} className="grid h-7 w-7 place-items-center rounded-lg hover:bg-slate-100"><Plus size={13} /></button></div><span className="text-sm font-black text-emerald-900">{formatMarketplacePrice(item.variant.price * item.quantity, lang)}</span></div>
                  </article>
                ))}
              </div>
              <OrderTotals subtotal={cartSubtotal} delivery={deliveryCharge} lang={lang} copy={c} onCheckout={() => { if (requireMarketAccess()) setView('checkout'); }} />
            </div>
          )}
        </section>
      )}

      {view === 'checkout' && (
        <section className="space-y-4">
          <button type="button" onClick={() => setView('cart')} className="inline-flex items-center gap-2 text-sm font-bold text-emerald-800 hover:text-emerald-950"><ArrowLeft size={16} />{c.cartTitle}</button>
          <div className="flex items-end justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[.16em] text-emerald-800">{c.demoOnly}</p><h2 className="mt-1 text-2xl font-black text-slate-900">{c.checkoutTitle}</h2></div></div>
          <form onSubmit={handleCheckout} className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
              <h3 className="mb-4 font-black text-slate-900">{c.deliveryAddress}</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <TextField required label={c.fullName} value={customer.name} onChange={(value) => setCustomer((old) => ({ ...old, name: value }))} autoComplete="name" />
                <TextField required label={c.phone} value={customer.phone} onChange={(value) => setCustomer((old) => ({ ...old, phone: value }))} inputMode="tel" autoComplete="tel" />
                <TextField required label={c.district} value={customer.district} onChange={(value) => setCustomer((old) => ({ ...old, district: value }))} />
                <TextField required label={c.upazila} value={customer.upazila} onChange={(value) => setCustomer((old) => ({ ...old, upazila: value }))} />
                <div className="sm:col-span-2"><TextField required label={c.address} value={customer.address} onChange={(value) => setCustomer((old) => ({ ...old, address: value }))} /></div>
              </div>
              <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-5 text-amber-950">{c.checkoutDisclaimer}</p>
            </div>
            <div className="space-y-4">
              {cartItems.length ? <OrderTotals subtotal={cartSubtotal} delivery={deliveryCharge} lang={lang} copy={c} submitLabel={c.placeOrder} /> : <div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm font-bold text-slate-700">{c.emptyCart}</p><button type="button" onClick={() => setView('catalog')} className="mt-3 text-xs font-extrabold text-emerald-800">{c.continueShopping}</button></div>}
            </div>
          </form>
        </section>
      )}

      {view === 'confirmation' && (
        <section className="mx-auto max-w-2xl rounded-3xl border border-emerald-100 bg-white p-6 text-center shadow-soft sm:p-10">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-800"><CheckCircle2 size={34} /></span>
          <h2 className="mt-4 text-2xl font-black text-slate-900">{c.confirmation}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">{c.confirmationText}</p>
          {lastOrder && <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-left"><p className="text-xs font-bold text-slate-500">{c.orderId}: <span className="font-black text-slate-900">{lastOrder.id}</span></p><h3 className="mt-4 text-sm font-black text-slate-900">{c.orderSummary}</h3><div className="mt-2 space-y-2">{lastOrder.items.map((line) => {
            const product = agriculturalProducts.find((item) => item.id === line.productId);
            const variant = product?.variants.find((item) => item.id === line.variantId);
            if (!product || !variant) return null;
            return <div key={`${line.productId}:${line.variantId}`} className="flex justify-between gap-2 text-xs"><span>{product.name[lang]} × {line.quantity}</span><span className="font-bold">{formatMarketplacePrice(variant.price * line.quantity, lang)}</span></div>;
          })}</div><div className="mt-3 flex justify-between border-t border-slate-200 pt-3 text-sm font-black"><span>{c.subtotal}</span><span>{formatMarketplacePrice(lastOrder.subtotal, lang)}</span></div></div>}
          <button type="button" onClick={() => setView('catalog')} className="mt-6 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-emerald-900">{c.browseMore}</button>
        </section>
      )}

      <p className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[10px] leading-5 text-slate-500"><BadgePercent size={14} className="mt-0.5 shrink-0 text-emerald-700" />{c.listingNotice} {c.checkoutDisclaimer}</p>
    </div>
  );
}

function FilterSelect({ label, value, onChange, allLabel, options }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  allLabel: string;
  options: [string, string][];
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-bold text-slate-600">{label}</span>
      <span className="relative block">
        <select value={value} onChange={(event) => onChange(event.target.value)} className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-2.5 py-2.5 pr-8 text-xs text-slate-800 outline-none focus:border-emerald-500">
          <option value="">{allLabel}</option>
          {options.map(([optionValue, optionLabel]) => <option key={optionValue} value={optionValue}>{optionLabel}</option>)}
        </select>
        <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
      </span>
    </label>
  );
}

function InfoCard({ title, children }: { title: string; children: ReactNode }) {
  return <section className="rounded-2xl border border-slate-200 bg-white p-4"><h3 className="mb-2 text-sm font-black text-slate-900">{title}</h3><div className="text-xs leading-5 text-slate-600">{children}</div></section>;
}

function TextField({ label, value, onChange, required, autoComplete, inputMode }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  autoComplete?: string;
  inputMode?: 'text' | 'tel';
}) {
  return <label className="block"><span className="mb-1.5 block text-xs font-bold text-slate-600">{label}</span><input required={required} autoComplete={autoComplete} inputMode={inputMode} value={value} onChange={(event) => onChange(event.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" /></label>;
}

function OrderTotals({ subtotal, delivery, lang, copy, onCheckout, submitLabel }: {
  subtotal: number;
  delivery: number;
  lang: Language;
  copy: (typeof pageCopy)[Language];
  onCheckout?: () => void;
  submitLabel?: string;
}) {
  return (
    <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <h3 className="font-black text-slate-900">{copy.orderSummary}</h3>
      <div className="mt-4 space-y-3 text-xs">
        <div className="flex justify-between gap-2 text-slate-600"><span>{copy.subtotal}</span><span className="font-bold text-slate-900">{formatMarketplacePrice(subtotal, lang)}</span></div>
        <div className="flex justify-between gap-2 text-slate-600"><span>{copy.delivery} <span className="text-[9px]">({copy.deliverySample})</span></span><span className="font-bold text-slate-900">{formatMarketplacePrice(delivery, lang)}</span></div>
        <div className="flex justify-between gap-2 border-t border-slate-100 pt-3 text-sm font-black text-slate-900"><span>{copy.total}</span><span className="text-emerald-900">{formatMarketplacePrice(subtotal + delivery, lang)}</span></div>
      </div>
      {(onCheckout || submitLabel) && <button type={submitLabel ? 'submit' : 'button'} onClick={onCheckout} disabled={!subtotal} className="mt-4 w-full rounded-xl bg-emerald-800 px-4 py-3 text-xs font-extrabold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-slate-300">{submitLabel ?? copy.checkout}</button>}
      <p className="mt-3 text-[10px] leading-4 text-slate-500">{copy.checkoutDisclaimer}</p>
    </aside>
  );
}

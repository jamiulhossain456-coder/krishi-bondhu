import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BadgeCheck, Clock3, Leaf, MapPin, MoreHorizontal, PackageCheck, Search, ShoppingBasket, Sprout, Tag, Timer, UserRound, WalletCards, Home, X } from 'lucide-react';
import type { Language } from '../types';
import type { SessionUser } from '../lib/auth';
import { t } from '../lib/i18n';
import { bestBidAmount, loadCropMarketplace, type CropMarketplaceData, type CropSaleLot, type SaleChannel } from '../lib/cropMarketplace';
import { BottomNavigation, Card, EmptyState, SmallTag } from '../components/ui';
import MainNavigation, { type MainNavigationItem } from '../components/MainNavigation';
import CropMarketplace from '../components/market/CropMarketplace';
import SiteFooter, { type FooterDestination } from '../components/SiteFooter';
import AgriculturalLoan from '../components/credit/AgriculturalLoan';

export type BuyerView = 'home' | 'marketplace' | 'auctions' | 'direct' | 'orders' | 'transactions' | 'account' | 'loan' | 'inputs';
type SortOrder = 'recent' | 'price-low' | 'price-high' | 'grade';

const AgriculturalMarketplacePage = lazy(() => import('./AgriculturalMarketplacePage'));

const emptyMarketplace: CropMarketplaceData = { lots: [], orders: [], transactions: [], standardShippingFee: 0 };

type BuyerLocalizedText = { en: string; bn: string };
type BuyerCropListing = {
  id: string;
  crop: BuyerLocalizedText;
  category: CropSaleLot['category'];
  saleChannels: readonly SaleChannel[];
  listedIn: BuyerLocalizedText;
  price: number;
  quantity: number;
  farmer: BuyerLocalizedText;
  location: BuyerLocalizedText;
  image: string;
  grade: CropSaleLot['grade'];
  description: BuyerLocalizedText;
  searchTerms: string[];
  createdAt: string;
  isDemo: boolean;
};

const demoCropData: Omit<BuyerCropListing, 'saleChannels'>[] = [
  {
    id: 'demo-brri-dhan-29', crop: { en: 'BRRI Dhan 29 Rice', bn: 'বিআরআরআই ধান ২৯ চাল' }, category: 'Grains / Pulses',
    listedIn: { en: 'Grain & Cereals', bn: 'শস্য ও দানাশস্য' }, price: 72, quantity: 420,
    farmer: { en: 'Abdul Karim', bn: 'আবদুল করিম' }, location: { en: 'Bogura', bn: 'বগুড়া' },
    image: '/images/crop-card-boro.jpg', grade: 'A',
    description: { en: 'Long-grain rice from a locally harvested paddy crop, cleaned and ready for local trade.', bn: 'স্থানীয়ভাবে কাটা ধান থেকে প্রস্তুত লম্বা দানার চাল; পরিষ্কার করে বাজারজাতের জন্য প্রস্তুত।' },
    searchTerms: ['BRRI Dhan 29', 'rice', 'চাল', 'ধান'], createdAt: '2026-11-30T10:00:00.000Z', isDemo: true,
  },
  {
    id: 'demo-miniket-rice', crop: { en: 'Miniket Rice', bn: 'মিনিকেট চাল' }, category: 'Grains / Pulses',
    listedIn: { en: 'Grain & Cereals', bn: 'শস্য ও দানাশস্য' }, price: 84, quantity: 260,
    farmer: { en: 'Rafiqul Islam', bn: 'রফিকুল ইসলাম' }, location: { en: 'Rangpur', bn: 'রংপুর' },
    image: '/images/crop-card-boro.jpg', grade: 'A',
    description: { en: 'Fine-grain rice for everyday cooking, offered as a local marketplace demonstration listing.', bn: 'প্রতিদিনের রান্নার উপযোগী চিকন চাল; স্থানীয় বাজারের প্রদর্শনী তালিকা হিসেবে দেখানো হয়েছে।' },
    searchTerms: ['Miniket', 'rice', 'চাল'], createdAt: '2026-11-28T10:00:00.000Z', isDemo: true,
  },
  {
    id: 'demo-fresh-potatoes', crop: { en: 'Fresh Potatoes', bn: 'তাজা আলু' }, category: 'Root Vegetables',
    listedIn: { en: 'Vegetables', bn: 'সবজি' }, price: 32, quantity: 650,
    farmer: { en: 'Nasima Begum', bn: 'নাসিমা বেগম' }, location: { en: 'Munshiganj', bn: 'মুন্সিগঞ্জ' },
    image: '/images/crop-card-potato.jpg', grade: 'A',
    description: { en: 'Freshly harvested, firm potatoes suited to everyday cooking.', bn: 'সদ্য তোলা, মজবুত ও প্রতিদিনের রান্নার উপযোগী আলু।' },
    searchTerms: ['potato', 'potatoes', 'আলু'], createdAt: '2026-11-26T10:00:00.000Z', isDemo: true,
  },
  {
    id: 'demo-red-onions', crop: { en: 'Red Onions', bn: 'লাল পেঁয়াজ' }, category: 'Root Vegetables',
    listedIn: { en: 'Vegetables', bn: 'সবজি' }, price: 70, quantity: 180,
    farmer: { en: 'Shahana Akter', bn: 'শাহানা আক্তার' }, location: { en: 'Faridpur', bn: 'ফরিদপুর' },
    image: '/images/crop-card-vegetables.jpg', grade: 'B',
    description: { en: 'Locally grown red onions with dry skins, listed for the current market season.', bn: 'শুকনো খোসাযুক্ত স্থানীয় লাল পেঁয়াজ, চলতি মৌসুমের বাজার তালিকা।' },
    searchTerms: ['onion', 'onions', 'পেঁয়াজ'], createdAt: '2026-11-24T10:00:00.000Z', isDemo: true,
  },
  {
    id: 'demo-tomatoes', crop: { en: 'Tomatoes', bn: 'টমেটো' }, category: 'Perishables / Leafy Greens',
    listedIn: { en: 'Vegetables', bn: 'সবজি' }, price: 48, quantity: 95,
    farmer: { en: 'Mizanur Rahman', bn: 'মিজানুর রহমান' }, location: { en: 'Jashore', bn: 'যশোর' },
    image: '/images/crop-card-vegetables.jpg', grade: 'A',
    description: { en: 'Bright, ripe tomatoes picked for fresh local sale.', bn: 'স্থানীয় বাজারে তাজা বিক্রির জন্য তোলা পাকা টমেটো।' },
    searchTerms: ['tomato', 'tomatoes', 'টমেটো'], createdAt: '2026-11-22T10:00:00.000Z', isDemo: true,
  },
  {
    id: 'demo-green-chillies', crop: { en: 'Green Chillies', bn: 'কাঁচা মরিচ' }, category: 'Perishables / Leafy Greens',
    listedIn: { en: 'Vegetables', bn: 'সবজি' }, price: 140, quantity: 45,
    farmer: { en: 'Salma Khatun', bn: 'সালমা খাতুন' }, location: { en: 'Narayanganj', bn: 'নারায়ণগঞ্জ' },
    image: '/images/crop-card-vegetables.jpg', grade: 'A',
    description: { en: 'Fresh green chillies harvested for household and retail buyers.', bn: 'পরিবার ও খুচরা ক্রেতাদের জন্য সংগ্রহ করা তাজা কাঁচা মরিচ।' },
    searchTerms: ['green chilli', 'green chillies', 'chili', 'chilli', 'মরিচ'], createdAt: '2026-11-20T10:00:00.000Z', isDemo: true,
  },
  {
    id: 'demo-mustard-seeds', crop: { en: 'Mustard Seeds', bn: 'সরিষার বীজ' }, category: 'Grains / Pulses',
    listedIn: { en: 'Oilseeds', bn: 'তৈলবীজ' }, price: 110, quantity: 160,
    farmer: { en: 'Harun Or Rashid', bn: 'হারুন অর রশিদ' }, location: { en: 'Naogaon', bn: 'নওগাঁ' },
    image: '/images/crop-card-mustard.jpg', grade: 'B',
    description: { en: 'Clean mustard seed from a local harvest, listed in the oilseeds section.', bn: 'স্থানীয়ভাবে উৎপাদিত পরিষ্কার সরিষার বীজ, তৈলবীজ বিভাগে তালিকাভুক্ত।' },
    searchTerms: ['mustard', 'mustard seed', 'oilseed', 'সরিষা', 'তৈলবীজ'], createdAt: '2026-11-18T10:00:00.000Z', isDemo: true,
  },
  {
    id: 'demo-wheat', crop: { en: 'Wheat', bn: 'গম' }, category: 'Grains / Pulses',
    listedIn: { en: 'Grain & Cereals', bn: 'শস্য ও দানাশস্য' }, price: 44, quantity: 300,
    farmer: { en: 'Jamal Uddin', bn: 'জামাল উদ্দিন' }, location: { en: 'Dinajpur', bn: 'দিনাজপুর' },
    image: '/images/crop-card-boro.jpg', grade: 'A',
    description: { en: 'Locally sourced wheat grain, available in a demonstration quantity.', bn: 'স্থানীয়ভাবে সংগৃহীত গম, প্রদর্শনীর জন্য নির্ধারিত পরিমাণে উপলভ্য।' },
    searchTerms: ['wheat', 'গম'], createdAt: '2026-11-16T10:00:00.000Z', isDemo: true,
  },
  {
    id: 'demo-eggplants', crop: { en: 'Eggplants', bn: 'বেগুন' }, category: 'Root Vegetables',
    listedIn: { en: 'Vegetables', bn: 'সবজি' }, price: 55, quantity: 110,
    farmer: { en: 'Rina Parvin', bn: 'রিনা পারভীন' }, location: { en: 'Bogra', bn: 'বগুড়া' },
    image: '/images/crop-card-potato.jpg', grade: 'B',
    description: { en: 'Fresh locally grown eggplants, ready for the nearby produce market.', bn: 'নিকটবর্তী কাঁচাবাজারে সরবরাহের জন্য প্রস্তুত স্থানীয় তাজা বেগুন।' },
    searchTerms: ['eggplant', 'eggplants', 'brinjal', 'বেগুন'], createdAt: '2026-11-14T10:00:00.000Z', isDemo: true,
  },
  {
    id: 'demo-seasonal-vegetables', crop: { en: 'Seasonal Vegetables', bn: 'মৌসুমি সবজি' }, category: 'Perishables / Leafy Greens',
    listedIn: { en: 'Vegetables', bn: 'সবজি' }, price: 40, quantity: 220,
    farmer: { en: 'Farida Yasmin', bn: 'ফরিদা ইয়াসমিন' }, location: { en: 'Comilla', bn: 'কুমিল্লা' },
    image: '/images/crop-card-vegetables.jpg', grade: 'C',
    description: { en: 'A seasonal mixed-vegetable listing for the local produce market.', bn: 'স্থানীয় কাঁচাবাজারের জন্য মৌসুমি মিশ্র সবজির একটি তালিকা।' },
    searchTerms: ['seasonal', 'vegetables', 'সবজি', 'মৌসুমি'], createdAt: '2026-11-12T10:00:00.000Z', isDemo: true,
  },
];

const demoCropListings: BuyerCropListing[] = demoCropData.map((listing) => ({ ...listing, saleChannels: ['direct'] }));

const copy = {
  en: {
    home: 'Home', crops: 'Crop Marketplace', auctions: 'Live Auctions', direct: 'Direct Sales', orders: 'My Orders', receipts: 'Transactions', account: 'Account', loan: 'Crop Loan', inputs: 'Input Store',
    heroTitle: 'Fresh Crops, Directly from Farmers.', heroBody: 'Discover quality-verified agricultural products and buy directly from farmers.',
    supplyChainTitle: 'Connecting Buyers to Better Agricultural Produce',
    supplyChainBody: 'Discover quality agricultural produce, connect directly with farmers, and build a more transparent and reliable food supply chain.',
    exploreMarketplace: 'Explore Marketplace', marketplaceActivity: 'Marketplace data currently available',
    farmersWithCrops: 'Farmers with available crops', availableCropListings: 'Available crop listings',
    activeAuctionCount: 'Active auctions', recordedTransactions: 'Recorded transactions',
    searchPlaceholder: 'Search crops, categories, farmers or locations', browseCrops: 'Browse Crops', exploreAuctions: 'Live Auctions',
    categories: 'Shop by Category', featured: 'Featured Crops', auctionPreview: 'Live Auctions', recent: 'Recently Added',
    availableNow: 'Available now', allCrops: 'Crops available from farmers', search: 'Search', category: 'Category', allCategories: 'All categories',
    grade: 'Quality grade', allGrades: 'All grades', sort: 'Sort by', newest: 'Recently added', priceLow: 'Lowest price', priceHigh: 'Highest price', bestGrade: 'Highest grade',
    categoryPerishables: 'Perishables / Leafy Greens', categoryRoot: 'Root Vegetables', categoryGrains: 'Grains / Pulses', categoryFruits: 'Fruits',
    viewCrop: 'View Crop', noMatchingCrops: 'No matching crops found', demoListing: 'Demo listing',
    demoListingsNote: 'Demonstration listings · sample data only', sliderHint: 'Crops move automatically · hover to pause',
    currentlyListedIn: 'Currently Listed In', availableIn: 'Available in', listedStatus: 'Listed', notListedStatus: 'Not listed',
    cropDetails: 'Crop details', cropDescription: 'Description', closeCropDetails: 'Close crop details',
    crop: 'Crop', price: 'Price', quantity: 'Available quantity', farmer: 'Farmer', location: 'Location', harvest: 'Harvest date',
    details: 'Listing details', viewDetails: 'Details', buy: 'Continue to purchase', bid: 'View auction', authenticated: 'Authenticated', notAuthenticated: 'No authentication record',
    startingBid: 'Current bid', startsAt: 'Starting bid', noCrops: 'There are no direct-sale crop listings yet.', noAuctions: 'There are no active auctions yet.',
    loadFailed: 'Marketplace data could not be loaded.', localNotice: 'This prototype stores marketplace activity in this browser. Payments and backend authorization are not integrated.',
    accountTitle: 'Buyer account', signOut: 'Log out', emptyCategory: 'No listings in this category yet.', noRecentCrops: 'No other crop listings to show here yet.',
    profile: 'Profile', noAddress: 'No location provided', verifiedAt: 'Verified at', token: 'Authentication token', status: 'Status',
    demoOpened: 'Buyer demo marketplace opened.',
    gradeA: 'Grade A', gradeB: 'Grade B', gradeC: 'Grade C', ungraded: 'Not graded',
    emptyView: 'Choose a marketplace section to continue.', loginRequired: 'Sign in as a buyer to continue.', farmerOnly: 'This action is available in the farmer workspace.',
    demoAuctionTitle: 'Demonstration auctions', demoDirectTitle: 'Demonstration direct sales', demoSalesDescription: 'Sample listings only · no orders or payments are processed.',
    listingStatus: 'Status', live: 'Live', ended: 'Ended', remainingTime: 'Time remaining', startingPrice: 'Starting price', currentBidLabel: 'Current bid',
    viewAuction: 'View auction', selectProduct: 'Select product', placeDemoBid: 'Place demo bid', minimumBid: 'Enter a bid above the current price.', bidUpdated: 'Demonstration bid updated.',
    productDescription: 'Product description', selectedProduct: 'Selected product', selectedQuantity: 'Quantity (kg)', estimatedSubtotal: 'Estimated subtotal',
    proceedToBilling: 'Proceed to billing', billingTitle: 'Visual billing estimate', buyerInformation: 'Buyer information', unitPrice: 'Price per kg',
    subtotal: 'Product subtotal', deliveryCharge: 'Delivery charge', handlingCharge: 'Handling charge', discount: 'Demonstration discount (5%)',
    finalEstimatedAmount: 'Final estimated amount', generateReceipt: 'Generate receipt', receiptTitle: 'Receipt', demonstrationReceipt: 'Demonstration Receipt',
    receiptNumber: 'Receipt number', issuedAt: 'Date and time', printReceipt: 'Print receipt', closeReceipt: 'Close receipt', reopenReceipt: 'View receipt',
    billingDisclaimer: 'Frontend demonstration only. This does not create an order or process payment.', closeSelection: 'Close details',
  },
  bn: {
    home: 'হোম', crops: 'ফসলের বাজার', auctions: 'লাইভ নিলাম', direct: 'সরাসরি বিক্রি', orders: 'আমার অর্ডার', receipts: 'লেনদেন', account: 'অ্যাকাউন্ট', loan: 'কৃষি ঋণ', inputs: 'কৃষি উপকরণ',
    heroTitle: 'কৃষকের কাছ থেকে সরাসরি তাজা ফসল।', heroBody: 'মান যাচাইকৃত কৃষিপণ্য খুঁজুন এবং সরাসরি কৃষকের কাছ থেকে কিনুন।',
    supplyChainTitle: 'উন্নত কৃষিপণ্যের সঙ্গে ক্রেতাদের সরাসরি সংযোগ',
    supplyChainBody: 'মানসম্মত কৃষিপণ্য খুঁজুন, সরাসরি কৃষকদের সঙ্গে যুক্ত হন এবং আরও স্বচ্ছ ও নির্ভরযোগ্য খাদ্য সরবরাহ ব্যবস্থা গড়ে তুলুন।',
    exploreMarketplace: 'ফসলের বাজার ঘুরে দেখুন', marketplaceActivity: 'বর্তমানে উপলভ্য বাজারের তথ্য',
    farmersWithCrops: 'উপলভ্য ফসল তালিকাভুক্ত কৃষক', availableCropListings: 'উপলভ্য ফসলের তালিকা',
    activeAuctionCount: 'চলমান নিলাম', recordedTransactions: 'নথিভুক্ত লেনদেন',
    searchPlaceholder: 'ফসল, বিভাগ, কৃষক বা অবস্থান খুঁজুন', browseCrops: 'ফসল দেখুন', exploreAuctions: 'লাইভ নিলাম',
    categories: 'বিভাগ অনুযায়ী পণ্য', featured: 'নির্বাচিত ফসল', auctionPreview: 'লাইভ নিলাম', recent: 'নতুন তালিকা',
    availableNow: 'এখন পাওয়া যাচ্ছে', allCrops: 'কৃষকের তালিকাভুক্ত ফসল', search: 'খুঁজুন', category: 'বিভাগ', allCategories: 'সব বিভাগ',
    grade: 'মানের গ্রেড', allGrades: 'সব গ্রেড', sort: 'সাজান', newest: 'নতুন তালিকা', priceLow: 'সর্বনিম্ন দাম', priceHigh: 'সর্বোচ্চ দাম', bestGrade: 'সর্বোচ্চ গ্রেড',
    categoryPerishables: 'পচনশীল / শাকপাতা', categoryRoot: 'মূলজাতীয় সবজি', categoryGrains: 'শস্য / ডাল', categoryFruits: 'ফল',
    viewCrop: 'ফসল দেখুন', noMatchingCrops: 'মেলে এমন কোনো ফসল পাওয়া যায়নি', demoListing: 'প্রদর্শনী তালিকা',
    demoListingsNote: 'প্রদর্শনী তালিকা · শুধু নমুনা তথ্য', sliderHint: 'ফসলগুলো স্বয়ংক্রিয়ভাবে চলে · কার্সর রাখলে থামবে',
    currentlyListedIn: 'বর্তমানে যেখানে তালিকাভুক্ত', availableIn: 'বিক্রির যে বিভাগে আছে', listedStatus: 'তালিকাভুক্ত', notListedStatus: 'তালিকাভুক্ত নয়',
    cropDetails: 'ফসলের বিস্তারিত', cropDescription: 'বিবরণ', closeCropDetails: 'ফসলের বিবরণ বন্ধ করুন',
    crop: 'ফসল', price: 'দাম', quantity: 'উপলব্ধ পরিমাণ', farmer: 'কৃষক', location: 'অবস্থান', harvest: 'ফসল কাটার তারিখ',
    details: 'তালিকার বিবরণ', viewDetails: 'বিস্তারিত', buy: 'কেনাকাটা চালিয়ে যান', bid: 'নিলাম দেখুন', authenticated: 'যাচাইকৃত', notAuthenticated: 'যাচাইয়ের তথ্য নেই',
    startingBid: 'বর্তমান দর', startsAt: 'শুরুর দর', noCrops: 'এখনও সরাসরি বিক্রির কোনো ফসল তালিকাভুক্ত হয়নি।', noAuctions: 'এখনও কোনো সক্রিয় নিলাম নেই।',
    loadFailed: 'বাজারের তথ্য লোড করা যায়নি।', localNotice: 'এই প্রোটোটাইপে বাজারের কার্যকলাপ এই ব্রাউজারে সংরক্ষিত হয়। পেমেন্ট ও সার্ভার-ভিত্তিক অনুমোদন সংযুক্ত নয়।',
    accountTitle: 'ক্রেতার অ্যাকাউন্ট', signOut: 'লগ আউট', emptyCategory: 'এই বিভাগে এখন কোনো তালিকা নেই।',
    profile: 'প্রোফাইল', noAddress: 'অবস্থান দেওয়া হয়নি', verifiedAt: 'যাচাইয়ের তারিখ', token: 'যাচাইকরণ টোকেন', status: 'অবস্থা',
    demoOpened: 'ক্রেতার ডেমো বাজার খোলা হয়েছে।',
    gradeA: 'গ্রেড A', gradeB: 'গ্রেড B', gradeC: 'গ্রেড C', ungraded: 'গ্রেড করা হয়নি',
    emptyView: 'চালিয়ে যেতে বাজারের একটি বিভাগ বেছে নিন।', loginRequired: 'চালিয়ে যেতে ক্রেতা হিসেবে লগ ইন করুন।', farmerOnly: 'এই কাজটি কৃষক ইন্টারফেসে পাওয়া যায়।', noRecentCrops: 'এখানে দেখানোর মতো অন্য কোনো ফসলের তালিকা নেই।',
    demoAuctionTitle: 'নমুনা নিলাম', demoDirectTitle: 'নমুনা সরাসরি বিক্রি', demoSalesDescription: 'শুধু নমুনা তালিকা · কোনো অর্ডার বা পেমেন্ট সম্পন্ন হয় না।',
    listingStatus: 'অবস্থা', live: 'চলমান', ended: 'শেষ', remainingTime: 'সময় বাকি', startingPrice: 'শুরুর দাম', currentBidLabel: 'বর্তমান দর',
    viewAuction: 'নিলাম দেখুন', selectProduct: 'পণ্য বাছুন', placeDemoBid: 'নমুনা দর দিন', minimumBid: 'বর্তমান দরের চেয়ে বেশি দর লিখুন।', bidUpdated: 'নমুনা দর হালনাগাদ হয়েছে।',
    productDescription: 'পণ্যের বিবরণ', selectedProduct: 'নির্বাচিত পণ্য', selectedQuantity: 'পরিমাণ (কেজি)', estimatedSubtotal: 'আনুমানিক উপমোট',
    proceedToBilling: 'বিলের হিসাবে যান', billingTitle: 'বিলের আনুমানিক হিসাব', buyerInformation: 'ক্রেতার তথ্য', unitPrice: 'প্রতি কেজির দাম',
    subtotal: 'পণ্যের উপমোট', deliveryCharge: 'ডেলিভারি খরচ', handlingCharge: 'হ্যান্ডলিং খরচ', discount: 'নমুনা ছাড় (৫%)',
    finalEstimatedAmount: 'সর্বশেষ আনুমানিক মোট', generateReceipt: 'রসিদ তৈরি করুন', receiptTitle: 'রসিদ', demonstrationReceipt: 'নমুনা রসিদ',
    receiptNumber: 'রসিদ নম্বর', issuedAt: 'তারিখ ও সময়', printReceipt: 'রসিদ প্রিন্ট করুন', closeReceipt: 'রসিদ বন্ধ করুন', reopenReceipt: 'রসিদ দেখুন',
    billingDisclaimer: 'শুধু সামনের অংশের প্রদর্শনী। এতে কোনো অর্ডার বা পেমেন্ট সম্পন্ন হয় না।', closeSelection: 'বিস্তারিত বন্ধ করুন',
  },
} as const;

type BuyerCopy = { [Key in keyof typeof copy.en]: string };

export function createBuyerNavigationItems(
  lang: Language,
  activeView: BuyerView | null,
  onNavigate: (view: BuyerView) => void,
): MainNavigationItem[] {
  const c = copy[lang];
  return [
    { id: 'home', label: c.home, icon: Sprout, active: activeView === 'home', onSelect: () => onNavigate('home') },
    { id: 'marketplace', label: c.crops, icon: ShoppingBasket, active: activeView === 'marketplace', onSelect: () => onNavigate('marketplace') },
    { id: 'auctions', label: c.auctions, icon: Timer, active: activeView === 'auctions', onSelect: () => onNavigate('auctions') },
    { id: 'direct', label: c.direct, icon: Tag, active: activeView === 'direct', onSelect: () => onNavigate('direct') },
    { id: 'orders', label: c.orders, icon: PackageCheck, active: activeView === 'orders', onSelect: () => onNavigate('orders') },
    { id: 'transactions', label: c.receipts, icon: Tag, active: activeView === 'transactions', onSelect: () => onNavigate('transactions') },
    { id: 'loan', label: c.loan, icon: WalletCards, active: activeView === 'loan', onSelect: () => onNavigate('loan') },
  ];
}

function money(amount: number, lang: Language): string {
  return `৳${new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-BD', { maximumFractionDigits: 2 }).format(amount)}`;
}

function gradeLabel(grade: CropSaleLot['grade'], c: BuyerCopy): string {
  return grade === 'A' ? c.gradeA : grade === 'B' ? c.gradeB : grade === 'C' ? c.gradeC : c.ungraded;
}

type BuyerSalesDemoListing = Omit<BuyerCropListing, 'saleChannels'> & {
  saleChannels: readonly SaleChannel[];
  channel: SaleChannel;
  startingPrice: number;
  currentBid: number;
  minimumIncrement: number;
  remainingMinutes?: number;
};

const demoAuctionSettings: Record<string, { startingPrice: number; currentBid: number; minimumIncrement: number; remainingMinutes: number }> = {
  'demo-brri-dhan-29': { startingPrice: 58, currentBid: 64, minimumIncrement: 2, remainingMinutes: 136 },
  'demo-miniket-rice': { startingPrice: 68, currentBid: 73, minimumIncrement: 2, remainingMinutes: 91 },
  'demo-fresh-potatoes': { startingPrice: 24, currentBid: 29, minimumIncrement: 1, remainingMinutes: 202 },
  'demo-red-onions': { startingPrice: 56, currentBid: 61, minimumIncrement: 2, remainingMinutes: 78 },
  'demo-mustard-seeds': { startingPrice: 92, currentBid: 98, minimumIncrement: 2, remainingMinutes: 167 },
  'demo-tomatoes': { startingPrice: 37, currentBid: 41, minimumIncrement: 1, remainingMinutes: 112 },
  'demo-seasonal-vegetables': { startingPrice: 30, currentBid: 34, minimumIncrement: 1, remainingMinutes: 185 },
};

const buyerAuctionDemoListings: BuyerSalesDemoListing[] = demoCropData.flatMap((listing) => {
  const auction = demoAuctionSettings[listing.id];
  return auction ? [{ ...listing, saleChannels: ['auction'], channel: 'auction', ...auction }] : [];
});

const buyerDirectDemoListings: BuyerSalesDemoListing[] = demoCropData.map((listing) => ({
  ...listing,
  saleChannels: ['direct'],
  channel: 'direct',
  startingPrice: listing.price,
  currentBid: listing.price,
  minimumIncrement: 1,
}));

function buyerCategoryLabel(category: CropSaleLot['category'], c: BuyerCopy): string {
  if (category === 'Perishables / Leafy Greens') return c.categoryPerishables;
  if (category === 'Root Vegetables') return c.categoryRoot;
  if (category === 'Grains / Pulses') return c.categoryGrains;
  return c.categoryFruits;
}

function listingSection(category: CropSaleLot['category']): BuyerLocalizedText {
  if (category === 'Grains / Pulses') return { en: 'Grain & Cereals', bn: 'শস্য ও দানাশস্য' };
  if (category === 'Fruits') return { en: 'Fruits', bn: 'ফল' };
  return { en: 'Vegetables', bn: 'সবজি' };
}

function lotPrice(lot: CropSaleLot): number {
  return lot.channel === 'direct' ? lot.direct?.pricePerKg ?? 0 : bestBidAmount(lot);
}

function BuyerCropCard({ listing, lang, labels, onSelect, isDuplicate = false }: {
  listing: BuyerCropListing;
  lang: Language;
  labels: BuyerCopy;
  onSelect: (listing: BuyerCropListing) => void;
  isDuplicate?: boolean;
}) {
  const cropName = listing.crop[lang];
  const gradeTone = listing.grade === 'A' ? 'border-emerald-100 bg-emerald-50 text-emerald-800' : listing.grade === 'B' ? 'border-amber-100 bg-amber-50 text-amber-800' : 'border-slate-100 bg-slate-50 text-slate-600';
  const numberFormat = new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-BD');
  const unit = lang === 'bn' ? 'কেজি' : 'kg';

  return <article role="listitem" className="grid h-[136px] grid-cols-[76px_minmax(0,1fr)] items-center gap-3 rounded-2xl border border-slate-100 bg-white p-2.5">
    <img src={listing.image} alt={cropName} className="h-[112px] w-[76px] rounded-xl object-cover" />
    <div className="flex min-w-0 flex-col justify-between self-stretch py-1">
      <div className="min-w-0">
        <div className="flex min-w-0 items-center gap-1.5">
          <p className="truncate text-[10px] font-bold text-emerald-700">{buyerCategoryLabel(listing.category, labels)}</p>
          {listing.isDemo && <span className="shrink-0 rounded-full bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">{labels.demoListing}</span>}
        </div>
        <div className="mt-1 flex min-w-0 items-center gap-1.5">
          <h3 title={cropName} className="min-w-0 flex-1 truncate text-sm font-extrabold text-slate-900">{cropName}</h3>
          <span className={`shrink-0 rounded-full border px-1.5 py-0.5 text-[9px] font-extrabold ${gradeTone}`}>{gradeLabel(listing.grade, labels)}</span>
        </div>
      </div>
      <p className="truncate text-[11px] font-extrabold text-emerald-800">
        {money(listing.price, lang)}/{unit}<span className="px-1 text-slate-300">·</span>{numberFormat.format(listing.quantity)} {unit}
      </p>
      <div className="flex min-w-0 items-center justify-between gap-2">
        <p title={listing.farmer[lang]} className="min-w-0 truncate text-[10px] font-semibold text-slate-500">{labels.farmer}: {listing.farmer[lang]}</p>
        <button
          type="button"
          tabIndex={isDuplicate ? -1 : undefined}
          aria-label={`${labels.viewCrop}: ${cropName}`}
          onClick={() => onSelect(listing)}
          className={`shrink-0 rounded-lg bg-emerald-800 px-2.5 py-1.5 text-[10px] font-extrabold text-white transition hover:bg-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${lang === 'bn' ? 'font-bangla' : ''}`}
        >
          {labels.viewCrop}
        </button>
      </div>
    </div>
  </article>;
}

type BuyerDemoReceipt = {
  number: string;
  issuedAt: string;
  listing: BuyerSalesDemoListing;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  delivery: number;
  handling: number;
  discount: number;
  total: number;
};

function demoCountdown(endsAt: number, now: number, lang: Language): string {
  const secondsRemaining = Math.max(0, Math.ceil((endsAt - now) / 1000));
  const hours = Math.floor(secondsRemaining / 3600);
  const minutes = Math.floor((secondsRemaining % 3600) / 60);
  const seconds = secondsRemaining % 60;
  const formatter = new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-BD', { minimumIntegerDigits: 2, useGrouping: false });
  return [hours, minutes, seconds].map((value) => formatter.format(value)).join(':');
}

function BuyerSalesDemo({ channel, lang, user }: { channel: SaleChannel; lang: Language; user: SessionUser }) {
  const c = copy[lang];
  const listings = channel === 'auction' ? buyerAuctionDemoListings : buyerDirectDemoListings;
  const [selected, setSelected] = useState<BuyerSalesDemoListing | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [currentBid, setCurrentBid] = useState(0);
  const [demoBidValues, setDemoBidValues] = useState<Record<string, number>>({});
  const [bidDraft, setBidDraft] = useState('');
  const [bidMessage, setBidMessage] = useState('');
  const [billingOpen, setBillingOpen] = useState(false);
  const [receipt, setReceipt] = useState<BuyerDemoReceipt | null>(null);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const billingRef = useRef<HTMLDivElement>(null);
  const auctionEndTimes = useMemo(() => new Map(
    buyerAuctionDemoListings.map((listing) => [listing.id, Date.now() + (listing.remainingMinutes || 0) * 60_000]),
  ), []);

  useEffect(() => {
    if (channel !== 'auction') return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [channel]);

  const selectListing = (listing: BuyerSalesDemoListing) => {
    const displayedBid = demoBidValues[listing.id] ?? listing.currentBid;
    setSelected(listing);
    setQuantity(1);
    setCurrentBid(displayedBid);
    setBidDraft(String(displayedBid + listing.minimumIncrement));
    setBidMessage('');
    setBillingOpen(false);
    setReceipt(null);
    setReceiptOpen(false);
  };
  const unitPrice = selected ? (channel === 'auction' ? currentBid : selected.price) : 0;
  const subtotal = unitPrice * quantity;
  const delivery = 80;
  const handling = 12;
  const discount = Math.round(subtotal * 0.05 * 100) / 100;
  const total = subtotal + delivery + handling - discount;
  const numberFormat = new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-BD');
  const unit = lang === 'bn' ? 'কেজি' : 'kg';

  const submitDemoBid = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected || channel !== 'auction') return;
    const nextBid = Number(bidDraft);
    if (!Number.isFinite(nextBid) || nextBid < currentBid + selected.minimumIncrement) {
      setBidMessage(c.minimumBid);
      return;
    }
    setCurrentBid(nextBid);
    setDemoBidValues((values) => ({ ...values, [selected.id]: nextBid }));
    setBidDraft(String(nextBid + selected.minimumIncrement));
    setBidMessage(c.bidUpdated);
  };

  const openBilling = () => {
    setBillingOpen(true);
    window.requestAnimationFrame(() => billingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
  };

  const generateReceipt = () => {
    if (!selected) return;
    setReceipt({
      number: `KB-DEMO-${Date.now().toString(36).toUpperCase()}`,
      issuedAt: new Date().toISOString(),
      listing: selected,
      quantity,
      unitPrice,
      subtotal,
      delivery,
      handling,
      discount,
      total,
    });
    setReceiptOpen(true);
  };

  return <>
    <section className="space-y-4 rounded-3xl border border-emerald-100 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[.16em] text-emerald-700">{c.demoListing}</p>
          <h2 className={`mt-1 text-2xl font-black text-emerald-950 ${lang === 'bn' ? 'font-bangla' : ''}`}>{channel === 'auction' ? c.demoAuctionTitle : c.demoDirectTitle}</h2>
          <p className="mt-1 text-sm text-slate-500">{c.demoSalesDescription}</p>
        </div>
        <span className="rounded-full bg-amber-50 px-3 py-1.5 text-[11px] font-extrabold text-amber-900">{c.demoListing}</span>
      </div>

      <style>{`
        @keyframes buyer-sales-demo-loop { from { transform: translateY(0); } to { transform: translateY(-50%); } }
        @keyframes buyer-sales-demo-enter { from { opacity: 0; transform: translateY(14px) scale(.99); } to { opacity: 1; transform: translateY(0) scale(1); } }
        .buyer-sales-demo-track { display: flex; flex-direction: column; animation: buyer-sales-demo-loop 44s linear infinite; will-change: transform; }
        .buyer-sales-demo-track > div { flex: 0 0 auto; }
        .buyer-sales-demo-track-auction { animation-duration: 38s; }
        .buyer-sales-demo-track-direct { animation-duration: 46s; }
        .buyer-sales-demo-slider:hover .buyer-sales-demo-track,
        .buyer-sales-demo-slider:focus-within .buyer-sales-demo-track { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) { .buyer-sales-demo-track { animation: none !important; } }
        .buyer-demo-receipt { animation: buyer-sales-demo-enter 220ms ease-out both; }
        @media print {
          body * { visibility: hidden !important; }
          .buyer-demo-receipt, .buyer-demo-receipt * { visibility: visible !important; }
          .buyer-demo-receipt { position: fixed !important; inset: 0 auto auto 0 !important; width: 100% !important; max-height: none !important; overflow: visible !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; }
          .buyer-demo-receipt-actions { display: none !important; }
        }
      `}</style>

      <div className={`buyer-sales-demo-slider ${lang === 'bn' ? 'font-bangla' : ''}`}>
        <p className="mb-3 text-xs font-semibold text-slate-500">{c.sliderHint}</p>
        <div className="h-[450px] overflow-hidden rounded-2xl border border-slate-100 bg-slate-50/60 p-3 sm:h-[500px]">
          <div className={`buyer-sales-demo-track buyer-sales-demo-track-${channel}`}>
            {[false, true].map((duplicate) => <div key={duplicate ? 'duplicate' : 'list'} role="list" aria-label={channel === 'auction' ? c.demoAuctionTitle : c.demoDirectTitle} aria-hidden={duplicate} className="grid auto-rows-[186px] grid-cols-1 gap-3 pb-3 md:grid-cols-2">
              {listings.map((listing) => {
                const cropName = listing.crop[lang];
                const listedPrice = channel === 'auction' ? demoBidValues[listing.id] ?? listing.currentBid : listing.price;
                const endsAt = auctionEndTimes.get(listing.id) || now;
                const ended = channel === 'auction' && endsAt <= now;
                return <article key={`${duplicate ? 'duplicate-' : ''}${listing.id}`} role="listitem" className="grid h-[186px] grid-cols-[76px_minmax(0,1fr)] items-center gap-3 rounded-2xl border border-slate-100 bg-white p-2.5">
                  <img src={listing.image} alt={cropName} className="h-[160px] w-[76px] rounded-xl object-cover" />
                  <div className="flex min-w-0 flex-col justify-between self-stretch py-1">
                    <div className="min-w-0">
                      <p className="truncate text-[10px] font-bold text-emerald-700">{buyerCategoryLabel(listing.category, c)}</p>
                      <div className="mt-1 flex min-w-0 items-center gap-1.5">
                        <h3 title={cropName} className="min-w-0 flex-1 truncate text-sm font-extrabold text-slate-900">{cropName}</h3>
                        {channel === 'auction' && <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-extrabold ${ended ? 'bg-slate-100 text-slate-600' : 'bg-emerald-50 text-emerald-800'}`}>{ended ? c.ended : c.live}</span>}
                      </div>
                      <p className="mt-1 truncate text-[10px] font-semibold text-slate-500">{c.farmer}: {listing.farmer[lang]}</p>
                      {channel === 'direct' && <p title={listing.description[lang]} className="truncate text-[10px] text-slate-500">{listing.description[lang]}</p>}
                    </div>
                    <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px]">
                      <p className="truncate text-emerald-800"><strong>{channel === 'auction' ? c.currentBidLabel : c.price}:</strong> {money(listedPrice, lang)}/{unit}</p>
                      <p className="truncate text-slate-600"><strong>{c.quantity}:</strong> {numberFormat.format(listing.quantity)} {unit}</p>
                      {channel === 'auction' && <p className="truncate text-slate-600"><strong>{c.startingPrice}:</strong> {money(listing.startingPrice, lang)}</p>}
                      {channel === 'auction' && <p className={`truncate font-bold ${ended ? 'text-rose-700' : 'text-emerald-700'}`}><strong>{c.remainingTime}:</strong> {ended ? c.ended : demoCountdown(endsAt, now, lang)}</p>}
                    </div>
                    <button type="button" tabIndex={duplicate ? -1 : undefined} disabled={ended} aria-label={`${channel === 'auction' ? c.viewAuction : c.selectProduct}: ${cropName}`} onClick={() => selectListing(listing)} className="w-full rounded-lg bg-emerald-800 px-2.5 py-1.5 text-[10px] font-extrabold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50">
                      {channel === 'auction' ? c.viewAuction : c.selectProduct}
                    </button>
                  </div>
                </article>;
              })}
            </div>)}
          </div>
        </div>
      </div>

      {selected && <section className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4 sm:p-5" style={{ animation: 'buyer-sales-demo-enter 220ms ease-out both' }}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-black uppercase tracking-wide text-emerald-700">{c.selectedProduct}</p>
            <h3 className="mt-1 text-xl font-black text-emerald-950">{selected.crop[lang]}</h3>
            <p className="mt-1 text-xs font-semibold text-slate-500">{buyerCategoryLabel(selected.category, c)} · {c.farmer}: {selected.farmer[lang]}</p>
          </div>
          <button type="button" onClick={() => { setSelected(null); setBillingOpen(false); setReceipt(null); setReceiptOpen(false); }} className="rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs font-bold text-emerald-800">{c.closeSelection}</button>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-[minmax(10rem,.65fr)_minmax(0,1.35fr)]">
          <img src={selected.image} alt={selected.crop[lang]} className="h-48 w-full rounded-xl object-cover md:h-full md:min-h-48" />
          <div className="space-y-3">
            <p className="text-sm leading-6 text-slate-600">{selected.description[lang]}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              <p className="rounded-xl bg-white p-3 text-xs text-slate-600">{c.price}: <strong className="text-emerald-800">{money(unitPrice, lang)}/{unit}</strong></p>
              <p className="rounded-xl bg-white p-3 text-xs text-slate-600">{c.quantity}: <strong>{numberFormat.format(selected.quantity)} {unit}</strong></p>
            </div>
            {channel === 'auction' && <form onSubmit={submitDemoBid} className="rounded-xl border border-emerald-100 bg-white p-3">
              <label className="block text-xs font-bold text-slate-600">{c.currentBidLabel}: {money(currentBid, lang)} / {unit}
                <input aria-label={c.placeDemoBid} type="number" min={currentBid + selected.minimumIncrement} step="0.01" value={bidDraft} onChange={(event) => setBidDraft(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
              </label>
              <button type="submit" className="mt-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-900">{c.placeDemoBid}</button>
              {bidMessage && <p role="status" className="mt-2 text-xs font-bold text-emerald-800">{bidMessage}</p>}
            </form>}
            <label className="block text-xs font-bold text-slate-600">{c.selectedQuantity}
              <input aria-label={c.selectedQuantity} type="number" min="1" max={selected.quantity} step="1" value={quantity} onChange={(event) => setQuantity(Math.min(selected.quantity, Math.max(1, Number(event.target.value) || 1)))} className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm" />
            </label>
            <p className="rounded-xl bg-white p-3 text-sm text-slate-600">{c.estimatedSubtotal}: <strong className="text-emerald-800">{money(subtotal, lang)}</strong></p>
            <button type="button" onClick={openBilling} className="w-full rounded-xl bg-emerald-800 px-4 py-3 text-sm font-extrabold text-white transition hover:bg-emerald-900">{c.proceedToBilling}</button>
          </div>
        </div>
      </section>}

      {selected && billingOpen && <section ref={billingRef} className="rounded-2xl border border-emerald-100 bg-white p-4 sm:p-5" style={{ animation: 'buyer-sales-demo-enter 220ms ease-out both' }}>
        <h3 className="text-lg font-black text-emerald-950">{c.billingTitle}</h3>
        <p className="mt-2 rounded-xl bg-emerald-50/70 p-3 text-xs leading-5 text-slate-600"><strong>{c.buyerInformation}:</strong> {user.fullName} · {user.contact}{user.location?.address ? ` · ${user.location.address}` : ''}</p>
        <dl className="mt-3 grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-3 text-xs"><dt className="text-slate-500">{c.selectedProduct}</dt><dd className="mt-1 font-extrabold text-slate-800">{selected.crop[lang]} · {c.farmer}: {selected.farmer[lang]}</dd></div>
          <div className="rounded-xl bg-slate-50 p-3 text-xs"><dt className="text-slate-500">{c.unitPrice}</dt><dd className="mt-1 font-extrabold text-slate-800">{money(unitPrice, lang)} / {unit}</dd></div>
          <div className="rounded-xl bg-slate-50 p-3 text-xs"><dt className="text-slate-500">{c.selectedQuantity}</dt><dd className="mt-1 font-extrabold text-slate-800">{numberFormat.format(quantity)} {unit}</dd></div>
          <div className="rounded-xl bg-slate-50 p-3 text-xs"><dt className="text-slate-500">{c.subtotal}</dt><dd className="mt-1 font-extrabold text-slate-800">{money(subtotal, lang)}</dd></div>
          <div className="rounded-xl bg-slate-50 p-3 text-xs"><dt className="text-slate-500">{c.deliveryCharge}</dt><dd className="mt-1 font-extrabold text-slate-800">{money(delivery, lang)}</dd></div>
          <div className="rounded-xl bg-slate-50 p-3 text-xs"><dt className="text-slate-500">{c.handlingCharge}</dt><dd className="mt-1 font-extrabold text-slate-800">{money(handling, lang)}</dd></div>
          <div className="rounded-xl bg-slate-50 p-3 text-xs"><dt className="text-slate-500">{c.discount}</dt><dd className="mt-1 font-extrabold text-slate-800">−{money(discount, lang)}</dd></div>
          <div className="rounded-xl bg-emerald-50 p-3 text-xs"><dt className="text-emerald-800">{c.finalEstimatedAmount}</dt><dd className="mt-1 text-lg font-black text-emerald-900">{money(total, lang)}</dd></div>
        </dl>
        <p className="mt-3 rounded-xl border border-amber-100 bg-amber-50/70 p-3 text-xs text-amber-900">{c.billingDisclaimer}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={generateReceipt} className="rounded-xl bg-emerald-800 px-4 py-3 text-sm font-extrabold text-white transition hover:bg-emerald-900">{c.generateReceipt}</button>
          {receipt && !receiptOpen && <button type="button" onClick={() => setReceiptOpen(true)} className="rounded-xl border border-emerald-200 px-4 py-3 text-sm font-extrabold text-emerald-800">{c.reopenReceipt}</button>}
        </div>
      </section>}
    </section>

    {receipt && receiptOpen && <aside role="dialog" aria-label={c.receiptTitle} style={{ width: 'min(28rem, calc(100% - 1.5rem))' }} className="buyer-demo-receipt fixed right-3 top-[5.5rem] z-[80] max-h-[calc(100dvh-7rem)] max-w-md overflow-y-auto rounded-3xl border border-emerald-100 bg-white p-5 shadow-2xl shadow-emerald-950/20 sm:right-5 sm:p-6">
      <div className="flex items-start justify-between gap-3 border-b border-emerald-100 pb-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[.16em] text-emerald-700">KrishiBondhu</p>
          <h2 className="mt-1 text-xl font-black text-emerald-950">{c.receiptTitle}</h2>
        </div>
        <button type="button" aria-label={c.closeReceipt} onClick={() => setReceiptOpen(false)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600">{c.closeReceipt}</button>
      </div>
      <span className="mt-4 inline-flex rounded-full bg-amber-50 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wide text-amber-900">{c.demonstrationReceipt}</span>
      <dl className="mt-4 grid grid-cols-2 gap-2 text-xs">
        <div><dt className="text-slate-500">{c.receiptNumber}</dt><dd className="mt-1 break-all font-bold text-slate-800">{receipt.number}</dd></div>
        <div><dt className="text-slate-500">{c.issuedAt}</dt><dd className="mt-1 font-bold text-slate-800">{new Date(receipt.issuedAt).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-BD')}</dd></div>
      </dl>
      <div className="mt-4 space-y-2 border-y border-dashed border-slate-200 py-4 text-xs">
        <p><strong>{c.buyerInformation}:</strong> {user.fullName} · {user.contact}{user.location?.address ? ` · ${user.location.address}` : ''}</p>
        <p><strong>{c.farmer}:</strong> {receipt.listing.farmer[lang]}</p>
        <p><strong>{c.selectedProduct}:</strong> {receipt.listing.crop[lang]}</p>
        <p><strong>{c.selectedQuantity}:</strong> {numberFormat.format(receipt.quantity)} {unit}</p>
        <p><strong>{c.unitPrice}:</strong> {money(receipt.unitPrice, lang)} / {unit}</p>
      </div>
      <dl className="mt-4 space-y-2 text-xs">
        <div className="flex justify-between gap-3"><dt>{c.subtotal}</dt><dd className="font-bold">{money(receipt.subtotal, lang)}</dd></div>
        <div className="flex justify-between gap-3"><dt>{c.deliveryCharge}</dt><dd className="font-bold">{money(receipt.delivery, lang)}</dd></div>
        <div className="flex justify-between gap-3"><dt>{c.handlingCharge}</dt><dd className="font-bold">{money(receipt.handling, lang)}</dd></div>
        <div className="flex justify-between gap-3"><dt>{c.discount}</dt><dd className="font-bold">−{money(receipt.discount, lang)}</dd></div>
        <div className="flex justify-between gap-3 border-t border-emerald-100 pt-3 text-base font-black text-emerald-900"><dt>{c.finalEstimatedAmount}</dt><dd>{money(receipt.total, lang)}</dd></div>
      </dl>
      <p className="mt-4 text-center text-[10px] font-semibold text-slate-500">{c.billingDisclaimer}</p>
      <div className="buyer-demo-receipt-actions mt-4 flex gap-2">
        <button type="button" onClick={() => window.print()} className="flex-1 rounded-xl bg-emerald-800 px-3 py-2.5 text-xs font-extrabold text-white">{c.printReceipt}</button>
        <button type="button" onClick={() => setReceiptOpen(false)} className="flex-1 rounded-xl border border-emerald-200 px-3 py-2.5 text-xs font-extrabold text-emerald-800">{c.closeReceipt}</button>
      </div>
    </aside>}
  </>;
}

function BuyerCropDetails({ listing, lang, labels, isOpen, onClose }: {
  listing: BuyerCropListing;
  lang: Language;
  labels: BuyerCopy;
  isOpen: boolean;
  onClose: () => void;
}) {
  const cropName = listing.crop[lang];
  const numberFormat = new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-BD');
  const unit = lang === 'bn' ? 'কেজি' : 'kg';

  return <article key={listing.id} className={`rounded-3xl border border-emerald-100 bg-white p-4 sm:p-6 ${lang === 'bn' ? 'font-bangla' : ''}`} style={{ animation: 'buyer-crop-info-enter 260ms ease-out both' }}>
    <div className="grid gap-5 md:grid-cols-[minmax(14rem,.8fr)_minmax(0,1.2fr)]">
      <img src={listing.image} alt={cropName} className="h-52 w-full rounded-2xl object-cover md:h-full md:min-h-60" />
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-black uppercase tracking-[.16em] text-emerald-700">{labels.cropDetails}</p>
            <h2 className="mt-1 text-2xl font-black text-emerald-950">{cropName}</h2>
            <p className="mt-1 text-sm font-semibold text-slate-500">{buyerCategoryLabel(listing.category, labels)}</p>
          </div>
          <button type="button" aria-label={labels.closeCropDetails} title={labels.closeCropDetails} disabled={!isOpen} onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:pointer-events-none">
            <X size={18} />
          </button>
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-600"><span className="font-bold">{labels.cropDescription}:</span> {listing.description[lang]}</p>
        <dl className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-emerald-50/70 p-3">
            <dt className="text-xs font-semibold text-slate-500">{labels.price}</dt>
            <dd className="mt-1 font-extrabold text-emerald-800">{money(listing.price, lang)} / {unit}</dd>
          </div>
          <div className="rounded-xl bg-emerald-50/70 p-3">
            <dt className="text-xs font-semibold text-slate-500">{labels.quantity}</dt>
            <dd className="mt-1 font-extrabold text-emerald-900">{numberFormat.format(listing.quantity)} {unit}</dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <dt className="text-xs font-semibold text-slate-500">{labels.farmer}</dt>
            <dd className="mt-1 font-extrabold text-slate-800">{listing.farmer[lang]}</dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <dt className="text-xs font-semibold text-slate-500">{labels.location}</dt>
            <dd className="mt-1 font-extrabold text-slate-800">{listing.location[lang]}</dd>
          </div>
        </dl>
        <div className="mt-4 rounded-2xl border border-dashed border-emerald-200 px-4 py-3">
          <p className="text-xs font-bold text-slate-500">{labels.currentlyListedIn}</p>
          <p className="mt-1 font-extrabold text-emerald-900">{listing.listedIn[lang]}</p>
        </div>
        <div className="mt-3 rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-3">
          <p className="text-xs font-bold text-slate-500">{labels.availableIn}</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {(['direct', 'auction'] as const).map((channel) => {
              const isListed = listing.saleChannels.includes(channel);
              return <div key={channel} className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2">
                <span className="text-sm font-bold text-slate-700">{channel === 'direct' ? labels.direct : labels.auctions}</span>
                <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-extrabold ${isListed ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-500'}`}>
                  {isListed ? labels.listedStatus : labels.notListedStatus}
                </span>
              </div>;
            })}
          </div>
        </div>
      </div>
    </div>
  </article>;
}

function ProductCard({ lot, lang, labels, onChannel }: {
  lot: CropSaleLot;
  lang: Language;
  labels: BuyerCopy;
  onChannel: (channel: SaleChannel) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const price = lotPrice(lot);
  const stock = lot.channel === 'direct' ? lot.direct?.remainingKg ?? lot.weightKg : lot.weightKg;
  const gradeTone = lot.grade === 'A' ? 'green' : lot.grade === 'B' ? 'amber' : 'slate';

  return <Card className="overflow-hidden">
    {lot.authentication?.samplePhoto ? <img src={lot.authentication.samplePhoto} alt={lot.crop} className="h-40 w-full object-cover" /> : <div className="buyer-product-placeholder grid h-32 place-items-center text-emerald-700"><Leaf size={32} /></div>}
    <div className="space-y-3 p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0"><h3 className="truncate text-base font-extrabold text-slate-900">{lot.crop}</h3><p className="mt-1 text-xs text-slate-500">{lot.category}</p></div>
        <SmallTag tone={gradeTone}>{gradeLabel(lot.grade, labels)}</SmallTag>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-[11px]">
        <span className="font-extrabold text-emerald-800">{money(price, lang)}/kg</span>
        <span className="text-slate-400">·</span>
        <span className="text-slate-600">{stock.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-BD')} kg</span>
        {lot.authentication ? <SmallTag tone="green"><BadgeCheck size={12} />{labels.authenticated}</SmallTag> : <SmallTag tone="slate">{labels.notAuthenticated}</SmallTag>}
      </div>
      <div className="space-y-1 text-xs text-slate-500">
        <p>{labels.farmer}: <span className="font-semibold text-slate-700">{lot.farmerName}</span></p>
        <p className="flex items-center gap-1"><MapPin size={12} />{lot.farmLocation}</p>
      </div>
      <div className="flex gap-2 border-t border-slate-100 pt-3">
        <button type="button" onClick={() => setExpanded((old) => !old)} aria-expanded={expanded} className="flex-1 rounded-xl border border-emerald-200 px-3 py-2.5 text-xs font-extrabold text-emerald-800 hover:bg-emerald-50">{labels.viewDetails}</button>
        <button type="button" onClick={() => onChannel(lot.channel)} className="flex-1 rounded-xl bg-emerald-800 px-3 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-900">{lot.channel === 'auction' ? labels.bid : labels.buy}</button>
      </div>
      {expanded && <div className="space-y-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
        <p>{labels.quantity}: <strong>{stock.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-BD')} kg</strong></p>
        <p>{labels.harvest}: <strong>{new Date(`${lot.harvestDate}T00:00:00`).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-BD')}</strong></p>
        <p>{labels.status}: <strong>{lot.status}</strong></p>
        {lot.channel === 'auction' && <p>{labels.startsAt}: <strong>{money(lot.auction?.startingBid ?? 0, lang)}/kg</strong></p>}
        {lot.authentication && <>
          <p>{labels.verifiedAt}: <strong>{new Date(lot.authentication.verifiedAt).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-BD')}</strong></p>
          <p className="break-all">{labels.token}: <strong>{lot.authentication.token}</strong></p>
        </>}
      </div>}
    </div>
  </Card>;
}

function BuyerHomepageHero({ lang, labels, stats, onExplore }: {
  lang: Language;
  labels: BuyerCopy;
  stats: { farmers: number; crops: number; auctions: number; transactions: number };
  onExplore: () => void;
}) {
  const numberFormat = new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-BD');
  const items = [
    { label: labels.farmersWithCrops, value: stats.farmers },
    { label: labels.availableCropListings, value: stats.crops },
    { label: labels.activeAuctionCount, value: stats.auctions },
    { label: labels.recordedTransactions, value: stats.transactions },
  ];

  return <section className="bg-[#faf9f2]">
    <div aria-hidden="true" className="relative h-[220px] overflow-hidden sm:h-[240px] lg:h-[250px]">
      <img src="/images/crop-card-vegetables.jpg" alt="" className="absolute inset-0 h-full w-full object-cover object-center" />
      <img
        src="/images/crop-card-mustard.jpg"
        alt=""
        className="absolute inset-y-0 left-0 h-full w-[48%] object-cover object-[center_45%] sm:w-[42%]"
        style={{ maskImage: 'linear-gradient(to right, #000 58%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to right, #000 58%, transparent 100%)' }}
      />
      <img
        src="/images/crop-card-potato.jpg"
        alt=""
        className="absolute inset-y-0 right-0 h-full w-[38%] object-cover object-center"
        style={{ maskImage: 'linear-gradient(to left, #000 52%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to left, #000 52%, transparent 100%)' }}
      />
      <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(90deg, rgba(2, 44, 34, .2), transparent 50%, rgba(2, 44, 34, .2))' }} />
      <div className="absolute inset-x-0 bottom-0 h-24" style={{ backgroundImage: 'linear-gradient(to top, #faf9f2, rgba(250, 249, 242, .65) 40%, transparent)' }} />
    </div>

    <div className="px-4 pb-9 pt-1 sm:px-6 sm:pb-11 lg:px-8">
      <div className="mx-auto max-w-5xl text-center">
        <h1 className={`mx-auto max-w-4xl text-3xl font-black leading-tight tracking-tight text-[#143f2b] sm:text-4xl lg:text-5xl ${lang === 'bn' ? 'font-bangla' : ''}`}>
          {labels.supplyChainTitle}
        </h1>
        <p className={`mx-auto mt-4 max-w-3xl text-sm leading-6 text-[#465b4d] sm:text-base sm:leading-7 ${lang === 'bn' ? 'font-bangla' : ''}`}>
          {labels.supplyChainBody}
        </p>
        <button
          type="button"
          onClick={onExplore}
          className={`mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#21843b] px-7 py-3 text-sm font-extrabold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#176d30] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${lang === 'bn' ? 'font-bangla' : ''}`}
        >
          {labels.exploreMarketplace}<ArrowRight size={17} />
        </button>
        <div className="mt-8 text-left">
          <p className={`mb-3 text-center text-xs font-semibold tracking-wide text-[#647569] ${lang === 'bn' ? 'font-bangla' : ''}`}>{labels.marketplaceActivity}</p>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {items.map((item) => <div key={item.label} className="flex min-h-[88px] flex-col items-center justify-center rounded-2xl border border-[#dfe8d8] bg-white/55 px-3 py-3 text-center">
              <span className="text-2xl font-black leading-none text-[#174c31] sm:text-3xl">{numberFormat.format(item.value)}</span>
              <span className={`mt-2 text-xs font-semibold leading-5 text-[#53665a] sm:text-sm ${lang === 'bn' ? 'font-bangla' : ''}`}>{item.label}</span>
            </div>)}
          </div>
        </div>
      </div>
    </div>
  </section>;
}

export default function BuyerExperience({ lang, user, initialView = 'home', onChangeLang, onLogout, onToast, online, onToggleOnline }: {
  lang: Language;
  user: SessionUser;
  initialView?: BuyerView;
  onChangeLang: (value: Language) => void;
  onLogout: () => void;
  onToast: (message: string) => void;
  online: boolean;
  onToggleOnline: () => void;
}) {
  const c = copy[lang];
  const [view, setView] = useState<BuyerView>(initialView);
  const [data, setData] = useState<CropMarketplaceData>(emptyMarketplace);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [grade, setGrade] = useState('');
  const [sort, setSort] = useState<SortOrder>('recent');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState<BuyerCropListing | null>(null);
  const [cropDetailsOpen, setCropDetailsOpen] = useState(false);
  const cropDetailsRef = useRef<HTMLDivElement>(null);
  const cropDetailsCloseTimer = useRef<number | null>(null);

  useEffect(() => {
    const refresh = () => {
      try {
        setData(loadCropMarketplace());
        setLoadError('');
      } catch (caught) {
        setData(emptyMarketplace);
        setLoadError(caught instanceof Error ? caught.message : c.loadFailed);
      }
    };
    const handleStorage = (event: StorageEvent) => {
      if (!event.key || event.key === 'krishibondhu.crop-marketplace.v1') refresh();
    };
    refresh();
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [view, c.loadFailed]);

  useEffect(() => () => {
    if (cropDetailsCloseTimer.current !== null) window.clearTimeout(cropDetailsCloseTimer.current);
  }, []);

  const directLots = useMemo(() => data.lots.filter((lot) => lot.channel === 'direct' && lot.status === 'available'), [data.lots]);
  const activeAuctions = useMemo(() => data.lots.filter((lot) => lot.channel === 'auction' && lot.status === 'active'), [data.lots]);
  const categoryOptions = useMemo(() => Array.from(new Set(data.lots.map((lot) => lot.category))), [data.lots]);
  const marketplaceCategoryOptions = useMemo(() => Array.from(new Set([
    ...categoryOptions,
    ...demoCropListings.map((listing) => listing.category),
  ])), [categoryOptions]);
  const liveBuyerListings = useMemo<BuyerCropListing[]>(() => directLots.map((lot) => ({
    id: lot.id,
    crop: { en: lot.crop, bn: lot.crop },
    category: lot.category,
    saleChannels: [lot.channel],
    listedIn: listingSection(lot.category),
    price: lotPrice(lot),
    quantity: lot.direct?.remainingKg ?? lot.weightKg,
    farmer: { en: lot.farmerName, bn: lot.farmerName },
    location: { en: lot.farmLocation, bn: lot.farmLocation },
    image: lot.authentication?.samplePhoto || '/images/crop-card-vegetables.jpg',
    grade: lot.grade,
    description: {
      en: `${lot.crop} is listed by ${lot.farmerName} in ${lot.farmLocation}.`,
      bn: `${lot.farmLocation} এলাকায় ${lot.farmerName} এর তালিকাভুক্ত ${lot.crop}।`,
    },
    searchTerms: [lot.crop, lot.category, lot.farmerName, lot.farmLocation],
    createdAt: lot.createdAt,
    isDemo: false,
  })), [directLots]);
  const buyerCropListings = useMemo(() => [...demoCropListings, ...liveBuyerListings], [liveBuyerListings]);
  const filteredBuyerListings = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    const results = buyerCropListings.filter((listing) => {
      const searchValues = [
        listing.crop.en, listing.crop.bn, listing.category, buyerCategoryLabel(listing.category, c),
        listing.listedIn.en, listing.listedIn.bn, listing.farmer.en, listing.farmer.bn,
        listing.location.en, listing.location.bn, ...listing.searchTerms,
      ];
      const matchesQuery = !query || searchValues.some((value) => value.toLocaleLowerCase().includes(query));
      return matchesQuery && (!category || listing.category === category) && (!grade || listing.grade === grade);
    });
    return results.sort((left, right) => {
      if (sort === 'price-low') return left.price - right.price;
      if (sort === 'price-high') return right.price - left.price;
      if (sort === 'grade') return (right.grade === 'A' ? 3 : right.grade === 'B' ? 2 : right.grade === 'C' ? 1 : 0) - (left.grade === 'A' ? 3 : left.grade === 'B' ? 2 : left.grade === 'C' ? 1 : 0);
      return Date.parse(right.createdAt) - Date.parse(left.createdAt);
    });
  }, [buyerCropListings, search, category, grade, sort, c]);
  const featuredLots = useMemo(() => [...directLots].sort((a, b) =>
    (b.grade === 'A' ? 3 : b.grade === 'B' ? 2 : b.grade === 'C' ? 1 : 0) -
    (a.grade === 'A' ? 3 : a.grade === 'B' ? 2 : a.grade === 'C' ? 1 : 0) ||
    Number(Boolean(b.authentication)) - Number(Boolean(a.authentication)) ||
    Date.parse(b.createdAt) - Date.parse(a.createdAt),
  ).slice(0, 4), [directLots]);
  const featuredLotIds = useMemo(() => new Set(featuredLots.map((lot) => lot.id)), [featuredLots]);
  const newestDirect = useMemo(() => [...directLots]
    .filter((lot) => !featuredLotIds.has(lot.id))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, 4), [directLots, featuredLotIds]);
  const newestAuctions = useMemo(() => [...activeAuctions].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 3), [activeAuctions]);
  const farmersWithCrops = useMemo(() => new Set(directLots.map((lot) => lot.farmerId)).size, [directLots]);

  const selectBuyerCrop = (listing: BuyerCropListing) => {
    if (cropDetailsCloseTimer.current !== null) {
      window.clearTimeout(cropDetailsCloseTimer.current);
      cropDetailsCloseTimer.current = null;
    }
    setSelectedCrop(listing);
    setCropDetailsOpen(true);
    window.requestAnimationFrame(() => cropDetailsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
  };
  const closeBuyerCropDetails = () => {
    setCropDetailsOpen(false);
    if (cropDetailsCloseTimer.current !== null) window.clearTimeout(cropDetailsCloseTimer.current);
    cropDetailsCloseTimer.current = window.setTimeout(() => {
      setSelectedCrop(null);
      cropDetailsCloseTimer.current = null;
    }, 320);
  };

  const openChannel = (channel: SaleChannel) => setView(channel === 'auction' ? 'auctions' : 'direct');
  const syncBuyerMarketplaceView = (marketView: SaleChannel | 'tracking' | 'marketplace' | 'transactions') => {
    if (marketView === 'auction') setView('auctions');
    else if (marketView === 'direct') setView('direct');
    else if (marketView === 'tracking') setView('orders');
    else if (marketView === 'transactions') setView('transactions');
    else setView('marketplace');
  };
  const goToMarketplace = () => setView('marketplace');
  const navigateFooter = (destination: FooterDestination) => {
    const destinations: Partial<Record<FooterDestination, BuyerView>> = {
      home: 'home',
      marketplace: 'marketplace',
      auction: 'auctions',
      direct: 'direct',
      'buyer-dashboard': 'account',
    };
    const nextView = destinations[destination];
    if (!nextView) return;
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const navItems = createBuyerNavigationItems(lang, view, setView);

  return <div className="buyer-experience flex min-h-screen flex-col pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-0">
    <MainNavigation
      lang={lang}
      onChangeLang={onChangeLang}
      user={user}
      roleLabel={t(lang, 'roleBuyer')}
      items={navItems}
      online={online}
      mobileMenuOpen={mobileMenuOpen}
      onMobileMenuOpenChange={setMobileMenuOpen}
      onToggleOnline={onToggleOnline}
      onHome={() => setView('home')}
      onOpenAuth={() => onToast(c.loginRequired)}
      onOpenProfile={() => setView('account')}
      onLogout={onLogout}
      onDemo={() => {
        setSearch('');
        setCategory('');
        setGrade('');
        setSort('recent');
        setView('marketplace');
        onToast(c.demoOpened);
      }}
    />

    {view === 'home' && <BuyerHomepageHero
      lang={lang}
      labels={c}
      stats={{ farmers: farmersWithCrops, crops: directLots.length, auctions: activeAuctions.length, transactions: data.transactions.length }}
      onExplore={goToMarketplace}
    />}

    <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-8 px-4 py-6 pb-28 sm:px-6 sm:py-8 sm:pb-28 lg:px-8 lg:pb-10">
      {loadError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-800">{loadError || c.loadFailed}</p>}

      {view === 'home' && <>
        <section className="grid gap-6 rounded-[2rem] border border-emerald-100 bg-white p-6 shadow-sm sm:p-9 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,.8fr)] lg:items-center">
          <div>
            <SmallTag tone="green"><Sprout size={13} />{c.availableNow}</SmallTag>
            <h1 className={`mt-4 max-w-3xl text-3xl font-black leading-tight tracking-tight text-emerald-950 sm:text-5xl ${lang === 'bn' ? 'font-bangla' : ''}`}>{c.heroTitle}</h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">{c.heroBody}</p>
            <form onSubmit={(event) => { event.preventDefault(); goToMarketplace(); }} className="mt-6 flex flex-col gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2 sm:flex-row">
              <label className="flex min-w-0 flex-1 items-center gap-2 px-2"><Search size={18} className="shrink-0 text-emerald-700" /><span className="sr-only">{c.search}</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={c.searchPlaceholder} className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-slate-400" /></label>
              <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-extrabold text-white hover:bg-emerald-900">{c.search}<ArrowRight size={16} /></button>
            </form>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={goToMarketplace} className="rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-900">{c.browseCrops}</button>
              <button type="button" onClick={() => setView('auctions')} className="rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-extrabold text-emerald-800 hover:bg-emerald-50">{c.exploreAuctions}</button>
            </div>
          </div>
          <div className="hidden min-h-56 items-center justify-center rounded-[1.5rem] bg-emerald-50/70 text-emerald-700 lg:flex"><Sprout size={82} strokeWidth={1.2} /></div>
        </section>

        <section>
          <h2 className="text-xl font-extrabold text-slate-900">{c.categories}</h2>
          {categoryOptions.length ? <div className="mt-4 flex flex-wrap gap-2">{categoryOptions.map((item) => <button key={item} type="button" onClick={() => { setCategory(item); setView('marketplace'); }} className="rounded-full border border-emerald-100 bg-white px-4 py-2 text-xs font-bold text-emerald-900 transition hover:border-emerald-300 hover:bg-emerald-50">{item}</button>)}</div> : <p className="mt-3 text-sm text-slate-500">{c.noCrops}</p>}
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-xl font-extrabold text-slate-900">{c.featured}</h2><button type="button" onClick={goToMarketplace} className="text-xs font-extrabold text-emerald-800 hover:underline">{c.browseCrops}</button></div>
          {featuredLots.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{featuredLots.map((lot) => <ProductCard key={lot.id} lot={lot} lang={lang} labels={c} onChannel={openChannel} />)}</div> : <EmptyState icon={<ShoppingBasket size={26} />} title={c.featured} description={c.noCrops} />}
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-xl font-extrabold text-slate-900">{c.auctionPreview}</h2><button type="button" onClick={() => setView('auctions')} className="text-xs font-extrabold text-emerald-800 hover:underline">{c.exploreAuctions}</button></div>
          {newestAuctions.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{newestAuctions.map((lot) => <ProductCard key={lot.id} lot={lot} lang={lang} labels={c} onChannel={openChannel} />)}</div> : <EmptyState icon={<Timer size={26} />} title={c.auctionPreview} description={c.noAuctions} />}
        </section>

        <section>
          <h2 className="mb-4 text-xl font-extrabold text-slate-900">{c.recent}</h2>
          {newestDirect.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{newestDirect.map((lot) => <ProductCard key={lot.id} lot={lot} lang={lang} labels={c} onChannel={openChannel} />)}</div> : <EmptyState icon={<Clock3 size={26} />} title={c.recent} description={directLots.length ? c.noRecentCrops : c.noCrops} />}
        </section>
      </>}

      {view === 'marketplace' && <section className="space-y-5">
        <div><p className="text-[11px] font-black uppercase tracking-[.18em] text-emerald-700">KRISHIBONDHU · {c.crops}</p><h1 className="mt-2 text-3xl font-black text-emerald-950">{c.allCrops}</h1></div>
        <div className="grid gap-3 rounded-2xl border border-slate-100 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
          <label className="text-xs font-bold text-slate-600 sm:col-span-2">{c.search}<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={c.searchPlaceholder} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-500" /></label>
          <label className="text-xs font-bold text-slate-600">{c.category}<select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="">{c.allCategories}</option>{marketplaceCategoryOptions.map((item) => <option key={item} value={item}>{buyerCategoryLabel(item, c)}</option>)}</select></label>
          <label className="text-xs font-bold text-slate-600">{c.grade}<select value={grade} onChange={(event) => setGrade(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="">{c.allGrades}</option>{(['A', 'B', 'C', 'Ungraded'] as const).map((value) => <option key={value} value={value}>{gradeLabel(value, c)}</option>)}</select></label>
          <label className="text-xs font-bold text-slate-600">{c.sort}<select value={sort} onChange={(event) => setSort(event.target.value as SortOrder)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="recent">{c.newest}</option><option value="price-low">{c.priceLow}</option><option value="price-high">{c.priceHigh}</option><option value="grade">{c.bestGrade}</option></select></label>
        </div>
        {filteredBuyerListings.length ? <>
          <style>{`
            @keyframes buyer-crop-slider-loop { from { transform: translateY(0); } to { transform: translateY(-50%); } }
            @keyframes buyer-crop-info-enter { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
            .buyer-crop-slider-track { display: flex; flex-direction: column; animation: buyer-crop-slider-loop 42s linear infinite; will-change: transform; }
            .buyer-crop-slider-track > div { flex: 0 0 auto; }
            .buyer-crop-slider:hover .buyer-crop-slider-track,
            .buyer-crop-slider:focus-within .buyer-crop-slider-track,
            .buyer-crop-slider.is-searching .buyer-crop-slider-track { animation-play-state: paused; }
            @media (prefers-reduced-motion: reduce) { .buyer-crop-slider-track { animation: none !important; } }
          `}</style>
          <div className={`buyer-crop-slider ${search.trim() ? 'is-searching' : ''}`}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <p className="font-semibold text-slate-500">{c.demoListingsNote}</p>
              <p className="text-slate-400">{c.sliderHint}</p>
            </div>
            <div className="buyer-crop-slider-viewport h-[430px] overflow-hidden rounded-3xl border border-slate-100 bg-slate-50/60 p-3 md:h-[500px]">
              <div className="buyer-crop-slider-track">
                {[false, true].map((isDuplicate) => <div
                  key={isDuplicate ? 'duplicate-crops' : 'crops'}
                  role="list"
                  aria-label={c.allCrops}
                  aria-hidden={isDuplicate}
                  className="grid auto-rows-[136px] grid-cols-1 gap-3 pb-3 md:grid-cols-2"
                >
                  {filteredBuyerListings.map((listing) => <BuyerCropCard
                    key={`${isDuplicate ? 'duplicate-' : ''}${listing.id}`}
                    listing={listing}
                    lang={lang}
                    labels={c}
                    onSelect={selectBuyerCrop}
                    isDuplicate={isDuplicate}
                  />)}
                </div>)}
              </div>
            </div>
          </div>
        </> : <div role="status" className="rounded-2xl border border-slate-100 bg-white p-8 text-center text-sm font-semibold text-slate-500">
          {search.trim() ? c.noMatchingCrops : (category || grade ? c.emptyCategory : c.noCrops)}
        </div>}
        <div
          ref={cropDetailsRef}
          aria-hidden={!cropDetailsOpen}
          className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-out ${cropDetailsOpen ? 'grid-rows-[1fr] opacity-100' : 'pointer-events-none grid-rows-[0fr] opacity-0'}`}
          style={{ marginTop: cropDetailsOpen ? '1.25rem' : '0' }}
        >
          <div className="min-h-0 overflow-hidden">
            {selectedCrop && <BuyerCropDetails key={selectedCrop.id} listing={selectedCrop} lang={lang} labels={c} isOpen={cropDetailsOpen} onClose={closeBuyerCropDetails} />}
          </div>
        </div>
      </section>}

        {view === 'auctions' && <BuyerSalesDemo channel="auction" lang={lang} user={user} />}
        {view === 'auctions' && <CropMarketplace key="buyer-auctions" lang={lang} user={user} onOpenAuth={() => onToast(c.loginRequired)} onOpenQuality={() => onToast(c.farmerOnly)} onViewChange={syncBuyerMarketplaceView} onToast={onToast} buyerMode initialView="auction" />}
        {view === 'direct' && <BuyerSalesDemo channel="direct" lang={lang} user={user} />}
        {view === 'direct' && <CropMarketplace key="buyer-direct" lang={lang} user={user} onOpenAuth={() => onToast(c.loginRequired)} onOpenQuality={() => onToast(c.farmerOnly)} onViewChange={syncBuyerMarketplaceView} onToast={onToast} buyerMode initialView="direct" />}
      {view === 'orders' && <CropMarketplace key="buyer-orders" lang={lang} user={user} onOpenAuth={() => onToast(c.loginRequired)} onOpenQuality={() => onToast(c.farmerOnly)} onViewChange={syncBuyerMarketplaceView} onToast={onToast} buyerMode initialView="tracking" />}
      {view === 'transactions' && <CropMarketplace key="buyer-transactions" lang={lang} user={user} onOpenAuth={() => onToast(c.loginRequired)} onOpenQuality={() => onToast(c.farmerOnly)} onViewChange={syncBuyerMarketplaceView} onToast={onToast} buyerMode initialView="transactions" />}
      {view === 'loan' && <AgriculturalLoan key={`buyer-loan-${user.id}`} lang={lang} currentUser={user} onOpenAuth={() => onToast(c.loginRequired)} />}
      {view === 'inputs' && <Suspense fallback={<div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm font-bold text-slate-500">{lang === 'bn' ? 'কৃষি বাজার খোলা হচ্ছে…' : 'Opening input store…'}</div>}>
        <AgriculturalMarketplacePage lang={lang} currentUser={user} recommendation={null} onClearRecommendation={() => {}} onOpenAuth={() => onToast(c.loginRequired)} />
      </Suspense>}

      {view === 'account' && <Card className="max-w-3xl p-5 sm:p-7">
        <h1 className="text-2xl font-black text-emerald-950">{c.accountTitle}</h1>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div><p className="text-xs font-bold text-slate-500">{c.profile}</p><p className="mt-1 font-extrabold text-slate-900">{user.fullName}</p></div>
          <div><p className="text-xs font-bold text-slate-500">{lang === 'bn' ? 'যোগাযোগ' : 'Contact'}</p><p className="mt-1 break-all font-bold text-slate-800">{user.contact}</p></div>
          <div><p className="text-xs font-bold text-slate-500">{c.location}</p><p className="mt-1 font-bold text-slate-800">{user.location?.address || c.noAddress}</p></div>
        </div>
      </Card>}

      <p className="rounded-xl border border-amber-100 bg-amber-50/70 p-3 text-[11px] leading-5 text-amber-900">{c.localNotice}</p>
    </main>
    {view === 'home' && <SiteFooter lang={lang} role="buyer" showIntroduction onNavigate={navigateFooter} />}
    <BottomNavigation ariaLabel={t(lang, 'mobileNavigation')} items={[
      { id: 'home', label: c.home, icon: Home, active: !mobileMenuOpen && view === 'home', onClick: () => { setMobileMenuOpen(false); setView('home'); } },
      { id: 'marketplace', label: c.crops, icon: ShoppingBasket, active: !mobileMenuOpen && (view === 'marketplace' || view === 'auctions' || view === 'direct'), onClick: () => { setMobileMenuOpen(false); setView('marketplace'); } },
      { id: 'orders', label: c.orders, icon: PackageCheck, active: !mobileMenuOpen && (view === 'orders' || view === 'transactions'), onClick: () => { setMobileMenuOpen(false); setView('orders'); } },
      { id: 'more', label: lang === 'bn' ? 'আরও' : 'More', icon: MoreHorizontal, active: mobileMenuOpen || view === 'loan' || view === 'inputs', onClick: () => setMobileMenuOpen((open) => !open) },
      { id: 'account', label: c.account, icon: UserRound, active: !mobileMenuOpen && view === 'account', onClick: () => { setMobileMenuOpen(false); setView('account'); } },
    ]} />
  </div>;
}

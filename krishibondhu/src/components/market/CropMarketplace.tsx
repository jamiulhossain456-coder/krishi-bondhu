import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { BadgeCheck, Camera, Check, Clock3, MapPin, PackageCheck, Phone, ShieldCheck, Sprout, Tag, Timer, Truck } from 'lucide-react';
import type { Language } from '../../types';
import { getUserContactById, hasUserRole, normalizeContact, type SessionUser } from '../../lib/auth';
import { cropCategories, loadBatches, type QualityBatch } from '../../lib/quality';
import {
  bestBidAmount,
  calculatePayout,
  createAuthenticationToken,
  createMarketplaceId,
  createFulfillmentTracker,
  createTrackerActivity,
  DEFAULT_STANDARD_SHIPPING_FEE,
  gradePriceMultiplier,
  loadCropMarketplace,
  marketReferences,
  marketReferenceFor,
  saveCropMarketplace,
  type CropAuthentication,
  type CropGrade,
  type CropMarketplaceData,
  type CropSaleLot,
  type FulfillmentTracker,
  type FulfillmentMethod,
  type FulfillmentMode,
  type MarketOrder,
  type MarketplaceTransaction,
  type SaleChannel,
} from '../../lib/cropMarketplace';
import { Card, EmptyState, SectionTitle, SmallTag } from '../ui';
import { Modal } from '../ui/Modal';

const copy = {
  en: {
    title: 'Dual-Channel Crop Marketplace',
    buyerTitle: 'Buyer Crop Marketplace',
    buyerSubtitle: 'Browse existing farmer listings, place auction bids, and continue direct-sale purchases.',
    subtitle: 'Sell through a verified live auction or publish a fixed-price direct listing.',
    demoNote: 'Local demo marketplace: listings, bids, and receipts are saved in this browser.',
    gradedIntro: 'All Grade A crops from the Crop Grading section, along with other eligible graded batches, are available here. Select one to view its details and listing actions.',
    gradedCropList: 'Your graded crops',
    noGradedCrops: 'No eligible graded records yet. Complete crop grading to list a graded crop here.',
    addGradedCrop: 'Add a New Graded Crop',
    manualListing: 'Enter listing manually',
    selectedCrop: 'Selected graded crop',
    buyerContactInfo: 'Buyer contact information',
    buyerContactUnavailable: 'Contact details are unavailable in this browser profile.',
    highestBidder: 'Current highest bidder',
    auction: 'Live crop auction',
    direct: 'Local / average market sale',
    listCrop: 'List crop for sale',
    listDescription: 'Only farmer accounts can publish crop listings.',
    loginPrompt: 'Log in or register as a farmer to list crops.',
    login: 'Log in / Sign up',
    existingBatch: 'Import inspected batch (optional)',
    manual: 'Enter listing manually',
    crop: 'Crop name',
    category: 'Category',
    weight: 'Available weight (kg)',
    harvest: 'Harvest date',
    farmLocation: 'Farm location',
    batchHelp: 'Selecting your Grade A/B/C inspection record fills crop, category, weight, and grade.',
    chooseChannel: 'Choose a sales channel',
    workflowStepOne: 'Step 1 · Select a sales channel',
    workflowStepTwo: 'Step 2 · Complete the listing',
    changeChannel: 'Change channel',
    selectChannelPrompt: 'Choose one sales channel to continue. Only its workflow will be shown.',
    auctionGate: 'Channel A: Live Crop Auction (requires crop authentication)',
    directChannel: 'Channel B: Local / Average Market Direct Sale',
    grade: 'Quality grade',
    ungraded: 'Not graded',
    batchAuth: 'The linked inspection batch will authenticate this crop.',
    directAuth: 'Crop authentication required before this auction can be published.',
    authTitle: 'Crop authentication',
    variety: 'Seed / crop variety',
    sample: 'Live crop sample photo',
    sampleHelp: 'Upload a clear sample photo (up to 8 MB). A compressed preview is saved with the authentication record.',
    harvestConfirm: 'I confirm this is the correct harvest date.',
    addressConfirm: 'Enter your registered farm address to confirm the location.',
    verifyLocation: 'Verify location',
    gpsReady: 'Registered GPS coordinates are available; allow location access to compare the current position.',
    addressReady: 'No GPS coordinates are registered. Confirm the exact farm address on your profile.',
    startingBid: 'Starting base bid (৳/kg)',
    increment: 'Minimum bid increment (৳/kg)',
    reserve: 'Reserve price (optional, ৳/kg)',
    duration: 'Auction duration',
    twoMinutes: '2-Minute Quick Test',
    sixHours: '6 hours',
    twelveHours: '12 hours',
    oneDay: '24 hours',
    directPrice: 'Direct sale price (৳/kg)',
    useAverage: 'Use Average Market Price',
    fulfillment: 'Fulfillment method',
    pickup: 'Farm-Gate Pickup',
    hubDrop: 'Local Collection Hub Drop-off',
    publishAuction: 'Authenticate & Publish Auction',
    publishDirect: 'Publish Direct Sale',
    verifiedMessage: 'Crop and location verified. Publish to create the authentication token.',
    marketBoard: 'Live market price reference',
    localPrice: 'Local bazaar / mandi',
    averagePrice: 'Regional average',
    adjusted: 'Grade-adjusted prices (৳/kg)',
    referenceGrade: 'Reference quality grade',
    liveBoard: 'Live Auction Board',
    storefront: 'Direct Market Storefront',
    active: 'Active',
    noAuctions: 'No active auctions yet. Farmer listings appear here after crop authentication.',
    noDirect: 'No direct-sale crops are currently available.',
    currentBid: 'Current highest bid',
    base: 'Starting bid',
    bidCount: 'bids',
    closes: 'Closes in',
    placeBid: 'Place bid',
    loginToBid: 'Log in to place a bid',
    ownLot: 'Your listing',
    minBid: 'Minimum next bid',
    bidHistory: 'Timestamped bid history',
    noBids: 'No bids yet.',
    verifiedBadge: 'Verified Authentic Crop',
    token: 'Authentication token',
    authLocation: 'Farmer location',
    seed: 'Seed variety',
    seller: 'Farmer',
    buyerLabel: 'Buyer',
    batchLabel: 'Batch ID',
    remaining: 'Remaining stock',
    buyQuantity: 'Purchase quantity (kg)',
    buyNow: 'Buy Now',
    loginToBuy: 'Log in to buy',
    accept: 'Accept Highest Bid Early',
    moveDirect: 'Move to Channel B (Direct Market Sale)',
    expired: 'Auction ended without a qualifying bid.',
    sold: 'Sold',
    available: 'Available',
    soldOut: 'Sold out',
    dashboard: 'My Crop Sales & Auctions',
    activeAuctions: 'Active auctions',
    directStock: 'Direct-sale stock',
    revenue: 'Total revenue earned',
    myListings: 'My listings',
    receipt: 'Deal / pickup receipt',
    orderReceipt: 'Order confirmation receipt',
    orderVerification: 'Double-verify your order',
    verificationStep1: 'Step 1 · Review & verification PIN',
    verificationStep2: 'Step 2 · Confirm order details',
    orderPin: '4-digit Order Verification PIN',
    pinInstruction: 'Enter the PIN shown above to verify this order.',
    pinMismatch: 'The PIN does not match.',
    orderTermsConfirm: 'I verify the crop quantity, product price, service charge, shipping fee, and fulfillment terms.',
    verified: 'Verified',
    continueVerification: 'Continue to verification',
    confirmPlaceOrder: 'Confirm & Place Order',
    cancel: 'Cancel',
    lockedPrice: 'Locked market price',
    trackingTab: 'Track Orders / Live Shipments',
    marketplaceTab: 'Marketplace',
    transactionsTab: 'Transaction History / Receipts',
    auctionTracking: 'Live Auction Tracking',
    directTracking: 'Local Market Tracking',
    trackingTitle: 'Live order fulfillment tracker',
    trackingId: 'Tracking ID',
    quantity: 'Quantity',
    progress: 'Overall fulfillment progress',
    winningBidTotal: 'Winning bid total',
    buyerDestination: 'Buyer destination',
    fulfillmentLocation: 'Farm / hub location',
    vehicle: 'Vehicle ID',
    driver: 'Driver ID',
    eta: 'Live ETA',
    routeProgress: 'Live route / pickup progress',
    pickupWindow: 'Estimated pickup window',
    activityLog: 'Live activity log',
    noTrackers: 'Completed orders will appear here with their live trackers.',
    simulateProgress: 'Simulate live progress',
    simulationOn: 'Live simulation is running',
    simulationOff: 'Live simulation is paused',
    advanceStage: 'Advance Stage / Mark Dispatched',
    confirmDelivery: 'Confirm Delivery Received',
    auctionId: 'Auction ID',
    orderId: 'Order ID',
    shippingFee: 'Shipping & handling',
    buyerServiceCharge: 'Platform service charge (buyer)',
    shippingPayer: 'Paid by buyer',
    buyerPayable: 'Buyer total payable',
    paymentMethod: 'Payment method',
    paymentStatus: 'Payment status',
    paymentNotRecorded: 'Not recorded — no payment integration',
    shippingStatus: 'Shipping status',
    confirmedStatus: 'Order confirmed',
    processingStatus: 'Processing / collection',
    inTransitStatus: 'In transit',
    deliveredStatus: 'Delivery confirmed',
    notAvailable: 'Not available for this older order',
    transactionHistory: 'Transaction History / Receipts',
    transactionHistoryHelp: 'Completed orders are recorded here after the buyer confirms delivery.',
    filterChannel: 'Sales channel',
    filterStatus: 'Payment status',
    filterFrom: 'From date',
    filterTo: 'To date',
    allChannels: 'All channels',
    allStatuses: 'All statuses',
    noTransactions: 'No completed transaction records match these filters.',
    openReceipt: 'View receipt',
    printSavePdf: 'Print / Save as PDF',
    transactionId: 'Transaction ID',
    transactionDate: 'Transaction date',
    receiptTitle: 'Marketplace transaction receipt',
    receiptInstructions: 'Use your browser’s print dialog and choose “Save as PDF” to download this receipt.',
    adminShippingFee: 'Standard shipping & handling fee (৳ per order)',
    adminShippingFeeHelp: 'This fee is stored with each new order and is paid by the buyer. This local demo setting is not server-protected.',
    saveShippingFee: 'Save shipping fee',
    invalidShippingFee: 'Enter a valid shipping fee of zero or more.',
    transactionNotRecordedLegacy: 'Delivery was confirmed, but no transaction receipt was created because this older order has no recorded shipping fee.',
    stage: 'Stage',
    pending: 'Pending',
    trackerReceipt: 'Order confirmation',
    activityConfirmed: 'Order confirmed',
    activityAdvanced: 'Stage advanced',
    activitySimulationStarted: 'Live progress simulation started',
    activitySimulationStopped: 'Live progress simulation paused',
    activityDelivered: 'Delivery confirmed by buyer',
    activityFulfillmentChanged: 'Farmer switched to personal self-delivery',
    buyerLocationUnavailable: 'Buyer destination not provided',
    hubLocationPending: 'Collection hub location to be confirmed',
    noOrders: 'No completed sales or purchases yet.',
    total: 'Total',
    date: 'Date',
    details: 'Authentication details',
    submitError: 'Could not save this listing. Please try again.',
    locationMatch: 'Location matches your registered profile.',
    locationMismatch: 'Current GPS location does not match your registered farm location.',
    locationDenied: 'Location access was denied or unavailable. Check browser permissions and try again.',
    photoError: 'Choose an image smaller than 8 MB.',
    requiredError: 'Complete the required crop, weight, location, and harvest fields.',
    auctionError: 'Enter a positive base bid and increment. Reserve price must be at least the base bid.',
    authError: 'Verify the sample photo, crop variety, harvest date, and registered location before publishing.',
    bidError: 'Your bid must be at least the current highest bid plus the minimum increment.',
    stockError: 'Enter a purchase quantity within the remaining stock.',
    reserveError: 'The highest bid has not met the reserve price.',
    localDemo: 'Marketplace records are stored in this browser only. Payment status and method are not recorded; no payment provider or external auction service is connected.',
    fulfillmentMode: 'Preferred fulfillment & service charge',
    selfDeliveryOption: 'Farmer Personal Self-Delivery — 0% Service Charge (keep 100% earnings)',
    platformDeliveryOption: 'Platform Logistics / Local Collection Hub — 5% Standard Service Fee',
    earningsEstimator: 'Live earnings estimator',
    grossSaleValue: 'Gross sale value',
    serviceCharge: 'Service charge deducted',
    netPayout: 'Net farmer payout',
    selfFeeBadge: '0% Fee — Farmer Self-Delivery',
    platformFeeBadge: 'Platform Fulfilled · 5% Service Fee',
    legacyFeeBadge: 'No fee recorded (legacy order)',
    currentNetPayout: 'Net payout after fee',
    feeSaved: 'Service fees saved via self-delivery',
    feePaid: 'Service fees paid',
    totalGrossSales: 'Total gross sales',
    netEarnings: 'Net farmer earnings',
    switchSelfDelivery: 'Switch to Personal Self-Delivery (0% fee)',
    personalDeliveryEnRoute: 'Farmer Personal Delivery En Route',
    zeroFee: '0% Fee',
    feePercent: 'Fee rate',
  },
  bn: {
    title: 'দুই চ্যানেলের ফসল বাজার',
    buyerTitle: 'ক্রেতার ফসলের বাজার',
    buyerSubtitle: 'কৃষকের বিদ্যমান তালিকা দেখুন, নিলামে দর দিন এবং সরাসরি বিক্রির কেনাকাটা চালিয়ে যান।',
    subtitle: 'যাচাইকৃত লাইভ নিলাম অথবা নির্দিষ্ট দামে সরাসরি বিক্রির তালিকা দিন।',
    demoNote: 'লোকাল ডেমো বাজার: তালিকা, দর ও রসিদ এই ব্রাউজারে সংরক্ষিত হয়।',
    gradedIntro: 'ফসলের মান যাচাই বিভাগে থাকা সব A-গ্রেড ফসলসহ অন্যান্য যোগ্য গ্রেডের ব্যাচ এখানে পাওয়া যাবে। বিস্তারিত ও তালিকাভুক্তির বিকল্প দেখতে একটি বাছুন।',
    gradedCropList: 'আপনার মান যাচাইকৃত ফসল',
    noGradedCrops: 'এখনও উপযুক্ত মান যাচাইয়ের রেকর্ড নেই। এখানে ফসল তালিকাভুক্ত করতে আগে মান যাচাই সম্পন্ন করুন।',
    addGradedCrop: 'নতুন মান যাচাইকৃত ফসল যোগ করুন',
    manualListing: 'নিজে তালিকার তথ্য দিন',
    selectedCrop: 'নির্বাচিত মান যাচাইকৃত ফসল',
    buyerContactInfo: 'ক্রেতার যোগাযোগের তথ্য',
    buyerContactUnavailable: 'এই ব্রাউজার প্রোফাইলে যোগাযোগের তথ্য পাওয়া যায়নি।',
    highestBidder: 'বর্তমান সর্বোচ্চ দরদাতা',
    auction: 'লাইভ ফসল নিলাম',
    direct: 'স্থানীয় / গড় বাজারে বিক্রি',
    listCrop: 'বিক্রির জন্য ফসল তালিকাভুক্ত করুন',
    listDescription: 'শুধু কৃষক অ্যাকাউন্ট থেকে ফসল বিক্রির তালিকা প্রকাশ করা যাবে।',
    loginPrompt: 'ফসল তালিকাভুক্ত করতে কৃষক হিসেবে লগ ইন বা নিবন্ধন করুন।',
    login: 'লগ ইন / নিবন্ধন',
    existingBatch: 'পরিদর্শিত ব্যাচ আনুন (ঐচ্ছিক)',
    manual: 'নিজে তালিকার তথ্য দিন',
    crop: 'ফসলের নাম',
    category: 'শ্রেণি',
    weight: 'উপলভ্য ওজন (কেজি)',
    harvest: 'ফসল তোলার তারিখ',
    farmLocation: 'খামারের অবস্থান',
    batchHelp: 'নিজের A/B/C গ্রেডের পরিদর্শন রেকর্ড বাছলে ফসল, শ্রেণি, ওজন ও গ্রেড পূরণ হবে।',
    chooseChannel: 'বিক্রির চ্যানেল বাছুন',
    workflowStepOne: 'ধাপ ১ · বিক্রির চ্যানেল বাছুন',
    workflowStepTwo: 'ধাপ ২ · তালিকার তথ্য পূরণ করুন',
    changeChannel: 'চ্যানেল পরিবর্তন',
    selectChannelPrompt: 'এগিয়ে যেতে একটি বিক্রির চ্যানেল বাছুন। শুধু নির্বাচিত চ্যানেলের প্রক্রিয়াটি দেখানো হবে।',
    auctionGate: 'চ্যানেল A: লাইভ ফসল নিলাম (ফসল যাচাইকরণ আবশ্যক)',
    directChannel: 'চ্যানেল B: স্থানীয় / গড় বাজারে সরাসরি বিক্রি',
    grade: 'মানের গ্রেড',
    ungraded: 'গ্রেড করা হয়নি',
    batchAuth: 'সংযুক্ত পরিদর্শন ব্যাচটি ফসল যাচাই করবে।',
    directAuth: 'নিলামে প্রকাশের আগে ফসলের সত্যতা যাচাই করতে হবে।',
    authTitle: 'ফসল যাচাইকরণ',
    variety: 'বীজ / ফসলের জাত',
    sample: 'তাজা ফসলের নমুনার ছবি',
    sampleHelp: 'পরিষ্কার নমুনার ছবি দিন (সর্বোচ্চ ৮ MB)। যাচাইকরণের সঙ্গে সংকুচিত প্রিভিউ সংরক্ষিত হবে।',
    harvestConfirm: 'আমি নিশ্চিত করছি ফসল তোলার তারিখ সঠিক।',
    addressConfirm: 'অবস্থান নিশ্চিত করতে প্রোফাইলে থাকা খামারের ঠিকানা লিখুন।',
    verifyLocation: 'অবস্থান যাচাই করুন',
    gpsReady: 'প্রোফাইলে GPS স্থানাঙ্ক আছে; বর্তমান অবস্থান মেলাতে লোকেশন অনুমতি দিন।',
    addressReady: 'প্রোফাইলে GPS স্থানাঙ্ক নেই। প্রোফাইলে থাকা সঠিক খামারের ঠিকানা নিশ্চিত করুন।',
    startingBid: 'শুরুর ভিত্তিমূল্য (৳/কেজি)',
    increment: 'সর্বনিম্ন দর বৃদ্ধির পরিমাণ (৳/কেজি)',
    reserve: 'সংরক্ষিত ন্যূনতম দাম (ঐচ্ছিক, ৳/কেজি)',
    duration: 'নিলামের সময়',
    twoMinutes: '২ মিনিটের দ্রুত পরীক্ষা',
    sixHours: '৬ ঘণ্টা',
    twelveHours: '১২ ঘণ্টা',
    oneDay: '২৪ ঘণ্টা',
    directPrice: 'সরাসরি বিক্রির দাম (৳/কেজি)',
    useAverage: 'গড় বাজারদর ব্যবহার করুন',
    fulfillment: 'পণ্য নেওয়ার পদ্ধতি',
    pickup: 'খামার থেকে সংগ্রহ',
    hubDrop: 'স্থানীয় সংগ্রহ কেন্দ্রে জমা',
    publishAuction: 'যাচাই করে নিলাম প্রকাশ',
    publishDirect: 'সরাসরি বিক্রির তালিকা প্রকাশ',
    verifiedMessage: 'ফসল ও অবস্থান যাচাই হয়েছে। প্রকাশ করলে যাচাইকরণ টোকেন তৈরি হবে।',
    marketBoard: 'লাইভ বাজারদরের রেফারেন্স',
    localPrice: 'স্থানীয় বাজার / মাণ্ডি',
    averagePrice: 'আঞ্চলিক গড়',
    adjusted: 'গ্রেড অনুযায়ী দাম (৳/কেজি)',
    referenceGrade: 'রেফারেন্স মানের গ্রেড',
    liveBoard: 'লাইভ নিলাম বোর্ড',
    storefront: 'সরাসরি বাজার',
    active: 'চলমান',
    noAuctions: 'এখন কোনো নিলাম নেই। যাচাইকৃত কৃষক তালিকা এখানে দেখা যাবে।',
    noDirect: 'এখন সরাসরি বিক্রির কোনো ফসল নেই।',
    currentBid: 'সর্বোচ্চ বর্তমান দর',
    base: 'শুরুর দর',
    bidCount: 'টি দর',
    closes: 'শেষ হবে',
    placeBid: 'দর দিন',
    loginToBid: 'দর দিতে লগ ইন করুন',
    ownLot: 'আপনার তালিকা',
    minBid: 'পরবর্তী সর্বনিম্ন দর',
    bidHistory: 'সময়-সহ দর ইতিহাস',
    noBids: 'এখনও কোনো দর নেই।',
    verifiedBadge: 'যাচাইকৃত ফসল',
    token: 'যাচাইকরণ টোকেন',
    authLocation: 'কৃষকের অবস্থান',
    seed: 'বীজের জাত',
    seller: 'কৃষক',
    buyerLabel: 'ক্রেতা',
    batchLabel: 'ব্যাচ আইডি',
    remaining: 'অবশিষ্ট মজুত',
    buyQuantity: 'কেনার পরিমাণ (কেজি)',
    buyNow: 'এখনই কিনুন',
    loginToBuy: 'কিনতে লগ ইন করুন',
    accept: 'সর্বোচ্চ দর গ্রহণ করুন',
    moveDirect: 'চ্যানেল B-তে দিন (সরাসরি বিক্রি)',
    expired: 'যোগ্য দর ছাড়াই নিলাম শেষ হয়েছে।',
    sold: 'বিক্রি হয়েছে',
    available: 'উপলভ্য',
    soldOut: 'স্টক শেষ',
    dashboard: 'আমার ফসল বিক্রি ও নিলাম',
    activeAuctions: 'চলমান নিলাম',
    directStock: 'সরাসরি বিক্রির মজুত',
    revenue: 'মোট আয়',
    myListings: 'আমার তালিকা',
    receipt: 'চুক্তি / পিকআপ রসিদ',
    orderReceipt: 'অর্ডার নিশ্চিতকরণ রসিদ',
    orderVerification: 'অর্ডারটি দুই ধাপে যাচাই করুন',
    verificationStep1: 'ধাপ ১ · পর্যালোচনা ও যাচাইকরণ পিন',
    verificationStep2: 'ধাপ ২ · অর্ডারের তথ্য নিশ্চিত করুন',
    orderPin: '৪ সংখ্যার অর্ডার যাচাইকরণ পিন',
    pinInstruction: 'অর্ডার যাচাই করতে উপরে দেখানো পিন লিখুন।',
    pinMismatch: 'পিনটি মেলেনি।',
    orderTermsConfirm: 'আমি ফসলের পরিমাণ, পণ্যের দাম, সার্ভিস চার্জ, পরিবহন ফি ও পণ্য নেওয়ার শর্ত যাচাই করেছি।',
    verified: 'যাচাইকৃত',
    continueVerification: 'যাচাই চালিয়ে যান',
    confirmPlaceOrder: 'নিশ্চিত করে অর্ডার দিন',
    cancel: 'বাতিল',
    lockedPrice: 'নির্ধারিত বাজারদর',
    trackingTab: 'অর্ডার ও চালান ট্র্যাক করুন',
    marketplaceTab: 'বাজার',
    transactionsTab: 'লেনদেনের ইতিহাস / রসিদ',
    auctionTracking: 'লাইভ নিলাম ট্র্যাকিং',
    directTracking: 'স্থানীয় বাজার ট্র্যাকিং',
    trackingTitle: 'লাইভ অর্ডার পূরণ ট্র্যাকার',
    trackingId: 'ট্র্যাকিং আইডি',
    quantity: 'পরিমাণ',
    progress: 'সামগ্রিক অর্ডার অগ্রগতি',
    winningBidTotal: 'জয়ী দর মোট',
    buyerDestination: 'ক্রেতার গন্তব্য',
    fulfillmentLocation: 'খামার / হাবের অবস্থান',
    vehicle: 'গাড়ির আইডি',
    driver: 'চালকের আইডি',
    eta: 'লাইভ পৌঁছানোর সময়',
    routeProgress: 'লাইভ রুট / সংগ্রহের অগ্রগতি',
    pickupWindow: 'আনুমানিক সংগ্রহের সময়',
    activityLog: 'লাইভ কার্যকলাপ',
    noTrackers: 'সম্পন্ন অর্ডারগুলো লাইভ ট্র্যাকারসহ এখানে দেখা যাবে।',
    simulateProgress: 'লাইভ অগ্রগতি সিমুলেট করুন',
    simulationOn: 'লাইভ সিমুলেশন চলছে',
    simulationOff: 'লাইভ সিমুলেশন থামানো',
    advanceStage: 'পরবর্তী ধাপ / পাঠানো হয়েছে চিহ্নিত করুন',
    confirmDelivery: 'পণ্য পাওয়ার বিষয়টি নিশ্চিত করুন',
    auctionId: 'নিলাম আইডি',
    orderId: 'অর্ডার আইডি',
    shippingFee: 'পরিবহন ও হ্যান্ডলিং',
    buyerServiceCharge: 'প্ল্যাটফর্ম সার্ভিস চার্জ (ক্রেতা)',
    shippingPayer: 'ক্রেতা বহন করবেন',
    buyerPayable: 'ক্রেতার মোট প্রদেয়',
    paymentMethod: 'পেমেন্ট পদ্ধতি',
    paymentStatus: 'পেমেন্টের অবস্থা',
    paymentNotRecorded: 'রেকর্ড নেই — পেমেন্ট সংযোগ নেই',
    shippingStatus: 'পরিবহনের অবস্থা',
    confirmedStatus: 'অর্ডার নিশ্চিত',
    processingStatus: 'প্রক্রিয়াধীন / সংগ্রহ',
    inTransitStatus: 'পথে রয়েছে',
    deliveredStatus: 'পণ্য পাওয়া নিশ্চিত',
    notAvailable: 'এই পুরোনো অর্ডারের তথ্য নেই',
    transactionHistory: 'লেনদেনের ইতিহাস / রসিদ',
    transactionHistoryHelp: 'ক্রেতা পণ্য পাওয়া নিশ্চিত করার পর সম্পন্ন অর্ডার এখানে সংরক্ষিত হবে।',
    filterChannel: 'বিক্রির চ্যানেল',
    filterStatus: 'পেমেন্টের অবস্থা',
    filterFrom: 'শুরুর তারিখ',
    filterTo: 'শেষের তারিখ',
    allChannels: 'সব চ্যানেল',
    allStatuses: 'সব অবস্থা',
    noTransactions: 'এই ফিল্টারে কোনো সম্পন্ন লেনদেন পাওয়া যায়নি।',
    openReceipt: 'রসিদ দেখুন',
    printSavePdf: 'প্রিন্ট / PDF হিসেবে সংরক্ষণ',
    transactionId: 'লেনদেন আইডি',
    transactionDate: 'লেনদেনের তারিখ',
    receiptTitle: 'বাজারের লেনদেনের রসিদ',
    receiptInstructions: 'ব্রাউজারের প্রিন্ট অপশনে গিয়ে “Save as PDF” বেছে রসিদ ডাউনলোড করুন।',
    adminShippingFee: 'স্ট্যান্ডার্ড পরিবহন ও হ্যান্ডলিং ফি (৳ প্রতি অর্ডার)',
    adminShippingFeeHelp: 'নতুন অর্ডারের সঙ্গে এই ফি সংরক্ষিত হবে এবং ক্রেতা বহন করবেন। এই লোকাল ডেমো সেটিং সার্ভার-সুরক্ষিত নয়।',
    saveShippingFee: 'পরিবহন ফি সংরক্ষণ',
    invalidShippingFee: 'শূন্য বা তার বেশি একটি সঠিক পরিবহন ফি লিখুন।',
    transactionNotRecordedLegacy: 'পণ্য পাওয়া নিশ্চিত হয়েছে, তবে পুরোনো অর্ডারে পরিবহন ফি রেকর্ড না থাকায় লেনদেনের রসিদ তৈরি হয়নি।',
    stage: 'ধাপ',
    pending: 'অপেক্ষমাণ',
    trackerReceipt: 'অর্ডার নিশ্চিতকরণ',
    activityConfirmed: 'অর্ডার নিশ্চিত হয়েছে',
    activityAdvanced: 'ধাপ এগিয়েছে',
    activitySimulationStarted: 'লাইভ অগ্রগতি সিমুলেশন শুরু হয়েছে',
    activitySimulationStopped: 'লাইভ অগ্রগতি সিমুলেশন থেমেছে',
    activityDelivered: 'ক্রেতা পণ্য পাওয়া নিশ্চিত করেছেন',
    activityFulfillmentChanged: 'কৃষক নিজস্ব ডেলিভারি বেছে নিয়েছেন',
    buyerLocationUnavailable: 'ক্রেতার গন্তব্য দেওয়া হয়নি',
    hubLocationPending: 'সংগ্রহ কেন্দ্রের অবস্থান নিশ্চিত করা হবে',
    noOrders: 'এখনও কোনো বিক্রি বা কেনাকাটা সম্পন্ন হয়নি।',
    total: 'মোট',
    date: 'তারিখ',
    details: 'যাচাইকরণের তথ্য',
    submitError: 'তালিকাটি সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।',
    locationMatch: 'অবস্থান আপনার নিবন্ধিত প্রোফাইলের সঙ্গে মিলেছে।',
    locationMismatch: 'বর্তমান GPS অবস্থান নিবন্ধিত খামারের অবস্থানের সঙ্গে মেলেনি।',
    locationDenied: 'লোকেশন অনুমতি পাওয়া যায়নি। ব্রাউজারের অনুমতি পরীক্ষা করে আবার চেষ্টা করুন।',
    photoError: '৮ MB-এর ছোট ছবি বাছুন।',
    requiredError: 'ফসল, ওজন, অবস্থান ও ফসল তোলার তারিখ পূরণ করুন।',
    auctionError: 'শুরুর দর ও বৃদ্ধির পরিমাণ শূন্যের বেশি দিন। রিজার্ভ শুরুর দরের কম হতে পারবে না।',
    authError: 'প্রকাশের আগে নমুনার ছবি, ফসলের জাত, তারিখ ও অবস্থান যাচাই করুন।',
    bidError: 'আপনার দর বর্তমান সর্বোচ্চ দর ও ন্যূনতম বৃদ্ধির যোগফলের সমান বা বেশি হতে হবে।',
    stockError: 'অবশিষ্ট মজুতের মধ্যে কেনার পরিমাণ লিখুন।',
    reserveError: 'সর্বোচ্চ দর রিজার্ভ দামে পৌঁছায়নি।',
    localDemo: 'বাজারের রেকর্ড শুধু এই ব্রাউজারে থাকে। পেমেন্টের পদ্ধতি বা অবস্থা রেকর্ড হয় না; কোনো পেমেন্ট সেবা বা বাইরের নিলাম ব্যবস্থা যুক্ত নেই।',
    fulfillmentMode: 'পণ্য সরবরাহ ও সার্ভিস চার্জ বাছুন',
    selfDeliveryOption: 'কৃষকের নিজস্ব ডেলিভারি — ০% সার্ভিস চার্জ (১০০% আয় রাখুন)',
    platformDeliveryOption: 'প্ল্যাটফর্ম লজিস্টিকস / স্থানীয় সংগ্রহ কেন্দ্র — ৫% স্ট্যান্ডার্ড সার্ভিস ফি',
    earningsEstimator: 'তাৎক্ষণিক আয়ের হিসাব',
    grossSaleValue: 'মোট বিক্রয়মূল্য',
    serviceCharge: 'কর্তন করা সার্ভিস চার্জ',
    netPayout: 'কৃষকের নিট প্রাপ্য',
    selfFeeBadge: '০% ফি — কৃষকের নিজস্ব ডেলিভারি',
    platformFeeBadge: 'প্ল্যাটফর্ম সরবরাহ · ৫% সার্ভিস ফি',
    legacyFeeBadge: 'পুরোনো অর্ডার — ফি রেকর্ড নেই',
    currentNetPayout: 'ফি বাদে নিট প্রাপ্য',
    feeSaved: 'নিজে ডেলিভারিতে সাশ্রয়',
    feePaid: 'পরিশোধিত সার্ভিস ফি',
    totalGrossSales: 'মোট বিক্রয়',
    netEarnings: 'কৃষকের নিট আয়',
    switchSelfDelivery: 'নিজস্ব ডেলিভারি নিন (০% ফি)',
    personalDeliveryEnRoute: 'কৃষকের নিজস্ব ডেলিভারি পথে',
    zeroFee: '০% ফি',
    feePercent: 'ফি হার',
  },
};

const gradeTone: Record<CropGrade, 'green' | 'blue' | 'amber' | 'slate'> = {
  A: 'green',
  B: 'blue',
  C: 'amber',
  Ungraded: 'slate',
};
const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};
const money = (amount: number, lang: Language) => `৳${amount.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-BD', { maximumFractionDigits: 2 })}`;
const categoryLabel = (category: string, lang: Language) => lang === 'bn' ? ({
  'Perishables / Leafy Greens': 'পচনশীল / শাকপাতা',
  'Root Vegetables': 'মূলজাতীয় সবজি',
  'Grains / Pulses': 'শস্য / ডাল',
  Fruits: 'ফল',
}[category] || category) : category;

function isValidHarvestDate(value: string): boolean {
  return Boolean(value) && value <= today();
}

function distanceMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const radians = (degrees: number) => degrees * Math.PI / 180;
  const dLat = radians(lat2 - lat1);
  const dLng = radians(lng2 - lng1);
  const value = Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6_371_000 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

function compressPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the crop sample photo.'));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error('The selected crop sample is not a readable image.'));
      image.onload = () => {
        const scale = Math.min(1, 1000 / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext('2d');
        if (!context) {
          reject(new Error('Image compression is unavailable in this browser.'));
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function makeOrder(lot: CropSaleLot, buyer: SessionUser, channel: SaleChannel, quantityKg: number, unitPrice: number, fulfillment: FulfillmentMethod, shippingFee: number): MarketOrder {
  const createdAt = new Date().toISOString();
  const fulfillmentMode = lot.fulfillmentMode || 'platform-managed';
  const grossSaleValue = quantityKg * unitPrice;
  const payout = calculatePayout(grossSaleValue, fulfillmentMode);
  return {
    id: createMarketplaceId(channel === 'auction' ? 'KB-DEAL' : 'KB-ORDER'),
    lotId: lot.id,
    channel,
    sellerId: lot.farmerId,
    sellerName: lot.farmerName,
    buyerId: buyer.id,
    buyerName: buyer.fullName,
    quantityKg,
    unitPrice,
    total: grossSaleValue,
    fulfillment,
    fulfillmentMode,
    ...payout,
    shippingFee,
    buyerPayableTotal: grossSaleValue + payout.serviceChargeDeducted + shippingFee,
    buyerLocation: buyer.location?.address || '',
    tracker: createFulfillmentTracker(channel, createdAt),
    createdAt,
  };
}

function getOrderPayout(order: MarketOrder): { serviceChargePercent: 0 | 5; serviceChargeDeducted: number; netFarmerPayout: number } {
  if (order.fulfillmentMode === 'legacy') {
    return {
      serviceChargePercent: order.serviceChargePercent || 0,
      serviceChargeDeducted: order.serviceChargeDeducted || 0,
      netFarmerPayout: order.netFarmerPayout ?? order.total,
    };
  }
  const payout = calculatePayout(order.total, order.fulfillmentMode || 'platform-managed');
  return {
    serviceChargePercent: order.serviceChargePercent ?? payout.serviceChargePercent,
    serviceChargeDeducted: order.serviceChargeDeducted ?? payout.serviceChargeDeducted,
    netFarmerPayout: order.netFarmerPayout ?? payout.netFarmerPayout,
  };
}

function addMissingTrackers(data: CropMarketplaceData): { data: CropMarketplaceData; changed: boolean } {
  let changed = false;
  const lots = data.lots.map((lot) => {
    const fulfillmentMode = lot.fulfillmentMode || lot.auction?.fulfillmentMode || lot.direct?.fulfillmentMode || 'platform-managed';
    const modeChanged = lot.fulfillmentMode !== fulfillmentMode ||
      (lot.auction && lot.auction.fulfillmentMode !== fulfillmentMode) ||
      (lot.direct && lot.direct.fulfillmentMode !== fulfillmentMode);
    if (modeChanged) changed = true;
    return {
      ...lot,
      fulfillmentMode,
      ...(lot.auction ? { auction: { ...lot.auction, fulfillmentMode } } : {}),
      ...(lot.direct ? { direct: { ...lot.direct, fulfillmentMode } } : {}),
    };
  });
  const orders = data.orders.map((order) => {
    const tracker = order.tracker || createFulfillmentTracker(order.channel, order.createdAt);
    const legacy = order.fulfillmentMode === undefined;
    if (!order.tracker || legacy || order.serviceChargePercent === undefined ||
      order.serviceChargeDeducted === undefined || order.netFarmerPayout === undefined) changed = true;
    return {
      ...order,
      tracker,
      fulfillmentMode: order.fulfillmentMode || 'legacy',
      serviceChargePercent: order.serviceChargePercent ?? 0,
      serviceChargeDeducted: order.serviceChargeDeducted ?? 0,
      netFarmerPayout: order.netFarmerPayout ?? order.total,
    };
  });
  return { data: changed ? { ...data, lots, orders } : data, changed };
}

function advanceSimulatedTrackers(data: CropMarketplaceData, now: string): { data: CropMarketplaceData; changed: boolean } {
  let changed = false;
  const orders = data.orders.map((order) => {
    const tracker = order.tracker;
    if (!tracker?.simulateLive) return order;
    const finalStage = order.channel === 'auction' ? 4 : 3;
    const transitStage = order.channel === 'auction' ? 3 : 2;
    const progressPercent = Math.min(95, tracker.progressPercent + 3);
    let currentStage = tracker.currentStage;
    while (currentStage < finalStage - 1 && progressPercent >= ((currentStage + 1) / finalStage) * 100) {
      currentStage += 1;
    }
    const milestoneTimestamps = [...tracker.milestoneTimestamps];
    const activity = [...tracker.activity];
    if (currentStage !== tracker.currentStage) {
      milestoneTimestamps[currentStage] = now;
      activity.push(createTrackerActivity('stage-advanced', currentStage, now));
    }
    const inTransit = currentStage === transitStage;
    const routeProgressPercent = inTransit ? Math.min(100, tracker.routeProgressPercent + 5) : tracker.routeProgressPercent;
    const etaStartSeconds = order.channel === 'auction' ? 30 * 60 : 15 * 60;
    const reachedAwaitingConfirmation = currentStage === finalStage - 1;
    const simulateLive = !reachedAwaitingConfirmation;
    if (tracker.simulateLive && !simulateLive) {
      activity.push(createTrackerActivity('simulation-stopped', currentStage, now));
    }
    changed = true;
    return {
      ...order,
      tracker: {
        ...tracker,
        currentStage,
        progressPercent,
        routeProgressPercent,
        etaSeconds: inTransit ? Math.ceil(etaStartSeconds * (100 - routeProgressPercent) / 100) : tracker.etaSeconds,
        milestoneTimestamps,
        activity,
        simulateLive,
        updatedAt: now,
      },
    };
  });
  return { data: changed ? { ...data, orders } : data, changed };
}

function settleExpiredAuctions(data: CropMarketplaceData, now: number): { data: CropMarketplaceData; changed: boolean } {
  let changed = false;
  const orders = [...data.orders];
  const lots = data.lots.map((lot) => {
    if (lot.channel !== 'auction' || lot.status !== 'active' || !lot.auction || Date.parse(lot.auction.endsAt) > now) return lot;
    changed = true;
    const highest = bestBidAmount(lot);
    const reserveMet = lot.auction.bids.length > 0 &&
      (lot.auction.reservePrice === undefined || highest >= lot.auction.reservePrice);
    if (reserveMet) {
      const winner = [...lot.auction.bids].sort((a, b) => b.amount - a.amount || Date.parse(a.createdAt) - Date.parse(b.createdAt))[0];
      const fulfillmentMode = lot.fulfillmentMode || lot.auction.fulfillmentMode || 'platform-managed';
      const total = lot.weightKg * winner.amount;
      const payout = calculatePayout(total, fulfillmentMode);
      const shippingFee = data.standardShippingFee;
      const createdAt = new Date(now).toISOString();
      orders.push({
        id: createMarketplaceId('KB-DEAL'),
        lotId: lot.id,
        channel: 'auction',
        sellerId: lot.farmerId,
        sellerName: lot.farmerName,
        buyerId: winner.bidderId,
        buyerName: winner.bidderName,
        quantityKg: lot.weightKg,
        unitPrice: winner.amount,
        total,
        fulfillment: fulfillmentMode === 'self-delivery' ? 'Farmer Personal Self-Delivery' : 'Local Collection Hub Drop-off',
        fulfillmentMode,
        ...payout,
        shippingFee,
        buyerPayableTotal: total + payout.serviceChargeDeducted + shippingFee,
        buyerLocation: winner.bidderLocation || '',
        tracker: createFulfillmentTracker('auction', createdAt),
        createdAt,
      });
      return { ...lot, status: 'sold' as const };
    }
    return { ...lot, status: 'expired' as const };
  });
  return { data: changed ? { ...data, lots, orders } : data, changed };
}

export default function CropMarketplace({ lang, user, onOpenAuth, onOpenFarmerAuth, onOpenMarketplaceAuth, onOpenQuality, onViewChange, onToast, buyerMode = false, initialView = 'marketplace', viewRequest = 0 }: {
  lang: Language;
  user: SessionUser | null;
  onOpenAuth: () => void;
  onOpenFarmerAuth?: (view: SaleChannel | 'tracking' | 'marketplace' | 'transactions') => void;
  onOpenMarketplaceAuth?: (view: SaleChannel | 'tracking' | 'marketplace' | 'transactions') => void;
  onViewChange?: (view: SaleChannel | 'tracking' | 'marketplace' | 'transactions') => void;
  onOpenQuality: () => void;
  onToast: (message: string) => void;
  buyerMode?: boolean;
  initialView?: SaleChannel | 'tracking' | 'marketplace' | 'transactions';
  viewRequest?: number;
}) {
  const c = copy[lang];
  const hasMarketAccess = hasUserRole(user, 'farmer') || hasUserRole(user, 'buyer');
  const requestMarketplaceAuth = () => onOpenMarketplaceAuth ? onOpenMarketplaceAuth(channelView) : onOpenAuth();
  const requestFarmerAuth = () => onOpenFarmerAuth ? onOpenFarmerAuth(channelView) : onOpenAuth();
  const [data, setData] = useState<CropMarketplaceData>({
    lots: [],
    orders: [],
    transactions: [],
    standardShippingFee: DEFAULT_STANDARD_SHIPPING_FEE,
  });
  const [batches, setBatches] = useState<QualityBatch[]>([]);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [channelView, setChannelView] = useState<SaleChannel | 'tracking' | 'marketplace' | 'transactions'>(initialView);
  const changeChannelView = (view: SaleChannel | 'tracking' | 'marketplace' | 'transactions') => {
    setChannelView(view);
    onViewChange?.(view);
  };
  useEffect(() => { setChannelView(initialView); }, [initialView, viewRequest]);
  const [trackingChannel, setTrackingChannel] = useState<SaleChannel>('auction');
  const [transactionChannelFilter, setTransactionChannelFilter] = useState<'all' | SaleChannel>('all');
  const [transactionStatusFilter, setTransactionStatusFilter] = useState<'all' | 'not-integrated'>('all');
  const [transactionFrom, setTransactionFrom] = useState('');
  const [transactionTo, setTransactionTo] = useState('');
  const [selectedTransaction, setSelectedTransaction] = useState<MarketplaceTransaction | null>(null);
  const [shippingFeeInput, setShippingFeeInput] = useState(String(DEFAULT_STANDARD_SHIPPING_FEE));
  const [listingEditorOpen, setListingEditorOpen] = useState(false);
  const [listingStep, setListingStep] = useState<1 | 2>(1);
  const [revealedBuyerContacts, setRevealedBuyerContacts] = useState<Record<string, { bidderId: string; contact: string | null }>>({});
  const [referenceGrade, setReferenceGrade] = useState<CropGrade>('B');
  const [now, setNow] = useState(Date.now());
  const [pendingDirectOrder, setPendingDirectOrder] = useState<{
    lotId: string;
    quantityKg: number;
    unitPrice: number;
    total: number;
    fulfillment: FulfillmentMethod;
    fulfillmentMode: FulfillmentMode;
    shippingFee: number;
    pin: string;
    step: 1 | 2;
  } | null>(null);
  const [enteredPin, setEnteredPin] = useState('');
  const [termsConfirmed, setTermsConfirmed] = useState(false);
  const [focusedOrderId, setFocusedOrderId] = useState('');
  const knownOrderIdsRef = useRef(new Set<string>());

  const [batchId, setBatchId] = useState('');
  const [crop, setCrop] = useState('Potato');
  const [category, setCategory] = useState<(typeof cropCategories)[number]>('Root Vegetables');
  const [weight, setWeight] = useState('100');
  const [harvestDate, setHarvestDate] = useState(today);
  const [farmLocation, setFarmLocation] = useState(user?.location?.address || '');
  const [listingChannel, setListingChannel] = useState<SaleChannel>('auction');
  const [startingBid, setStartingBid] = useState('28');
  const [minimumIncrement, setMinimumIncrement] = useState('2');
  const [reservePrice, setReservePrice] = useState('');
  const [durationMs, setDurationMs] = useState(6 * 60 * 60 * 1000);
  const [directPrice, setDirectPrice] = useState('28');
  const [fulfillmentMode, setFulfillmentMode] = useState<FulfillmentMode>('platform-managed');
  const [fulfillment, setFulfillment] = useState<FulfillmentMethod>('Local Collection Hub Drop-off');
  const [variety, setVariety] = useState('');
  const [samplePhoto, setSamplePhoto] = useState('');
  const [harvestConfirmed, setHarvestConfirmed] = useState(false);
  const [addressConfirmation, setAddressConfirmation] = useState('');
  const [locationMatched, setLocationMatched] = useState(false);
  const [directVerified, setDirectVerified] = useState(false);
  const [purchaseQuantities, setPurchaseQuantities] = useState<Record<string, string>>({});
  const [bidDrafts, setBidDrafts] = useState<Record<string, string>>({});
  const marketplaceAdminContacts = (import.meta.env.VITE_MARKETPLACE_ADMIN_CONTACTS || '')
    .split(',')
    .map(normalizeContact)
    .filter(Boolean);
  const isMarketplaceAdmin = Boolean(user?.contact && marketplaceAdminContacts.includes(normalizeContact(user.contact)));

  const farmerBatches = useMemo(() => batches.filter((batch) =>
    batch.farmerId === user?.id &&
    ['A', 'B', 'C'].includes(batch.grade) &&
    batch.disputeStatus !== 'Under Review'
  ), [batches, user?.id]);
  const selectedBatch = farmerBatches.find((batch) => batch.id === batchId);
  const ownLots = useMemo(() => data.lots.filter((lot) => lot.farmerId === user?.id), [data.lots, user?.id]);
  const myOrders = useMemo(() => data.orders.filter((order) => order.sellerId === user?.id || order.buyerId === user?.id), [data.orders, user?.id]);
  const farmerOrders = data.orders.filter((order) => order.sellerId === user?.id);
  const ledgerGrossSales = farmerOrders.reduce((sum, order) => sum + order.total, 0);
  const ledgerFeesSaved = farmerOrders.reduce((sum, order) => sum + (
    order.fulfillmentMode === 'self-delivery'
      ? calculatePayout(order.total, 'platform-managed').serviceChargeDeducted
      : 0
  ), 0);
  const ledgerFeesPaid = farmerOrders.reduce((sum, order) => sum + getOrderPayout(order).serviceChargeDeducted, 0);
  const ledgerNetEarnings = farmerOrders.reduce((sum, order) => sum + getOrderPayout(order).netFarmerPayout, 0);
  const profileAddress = user?.location?.address?.trim() || '';
  const hasProfileCoordinates = Number.isFinite(user?.location?.latitude) && Number.isFinite(user?.location?.longitude);
  const estimatorWeight = Math.max(0, Number(weight) || 0);
  const estimatorPrice = Math.max(0, Number(listingChannel === 'auction' ? startingBid : directPrice) || 0);
  const estimatorGross = estimatorWeight * estimatorPrice;
  const estimatorPayout = calculatePayout(estimatorGross, fulfillmentMode);
  const myTransactions = useMemo(() => data.transactions
    .filter((transaction) => transaction.sellerId === user?.id || transaction.buyerId === user?.id)
    .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt)), [data.transactions, user?.id]);
  const filteredTransactions = myTransactions.filter((transaction) => (
    (transactionChannelFilter === 'all' || transaction.channel === transactionChannelFilter) &&
    (transactionStatusFilter === 'all' || transaction.paymentStatus === transactionStatusFilter) &&
    (!transactionFrom || transaction.completedAt.slice(0, 10) >= transactionFrom) &&
    (!transactionTo || transaction.completedAt.slice(0, 10) <= transactionTo)
  ));

  const changeFulfillmentMode = (mode: FulfillmentMode) => {
    setFulfillmentMode(mode);
    setFulfillment(mode === 'self-delivery' ? 'Farmer Personal Self-Delivery' : 'Local Collection Hub Drop-off');
  };

  useEffect(() => {
    setShippingFeeInput(String(data.standardShippingFee));
  }, [data.standardShippingFee]);

  useEffect(() => {
    try {
      const loaded = loadCropMarketplace();
      const hydrated = addMissingTrackers(loaded);
      if (hydrated.changed) saveCropMarketplace(hydrated.data);
      setData(hydrated.data);
      knownOrderIdsRef.current = new Set(hydrated.data.orders.map((order) => order.id));
      setLoadError('');
    } catch (caught) {
      setLoadError(caught instanceof Error ? caught.message : c.submitError);
    }
    setBatches(loadBatches());
  }, [user?.id, lang]);

  useEffect(() => {
    const refresh = () => {
      setNow(Date.now());
      try {
        const latest = loadCropMarketplace();
        const settled = settleExpiredAuctions(latest, Date.now());
        const simulated = advanceSimulatedTrackers(settled.data, new Date().toISOString());
        const next = simulated.data;
        if (settled.changed || simulated.changed) saveCropMarketplace(next);
        const newlyCreated = next.orders.filter((order) => !knownOrderIdsRef.current.has(order.id));
        knownOrderIdsRef.current = new Set(next.orders.map((order) => order.id));
        const myNewOrder = newlyCreated.find((order) => order.sellerId === user?.id || order.buyerId === user?.id);
        if (myNewOrder) {
          setFocusedOrderId(myNewOrder.id);
          setTrackingChannel(myNewOrder.channel);
          changeChannelView('tracking');
        }
        setData(next);
        setLoadError('');
      } catch (caught) {
        setLoadError(caught instanceof Error ? caught.message : c.submitError);
      }
    };
    const interval = window.setInterval(refresh, 1000);
    window.addEventListener('storage', refresh);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('storage', refresh);
    };
  }, [lang, user?.id]);

  const commit = (next: CropMarketplaceData) => {
    saveCropMarketplace(next);
    setData(next);
    knownOrderIdsRef.current = new Set(next.orders.map((order) => order.id));
    setLoadError('');
    setError('');
  };

  const saveStandardShippingFee = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fee = Number(shippingFeeInput);
    if (!Number.isFinite(fee) || fee < 0) {
      setError(c.invalidShippingFee);
      return;
    }
    try {
      const latest = loadCropMarketplace();
      commit({ ...latest, standardShippingFee: fee });
      onToast(lang === 'bn' ? 'স্ট্যান্ডার্ড পরিবহন ফি সংরক্ষণ হয়েছে।' : 'Standard shipping fee saved.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : c.submitError);
    }
  };

  const printTransactionReceipt = () => {
    const root = document.documentElement;
    const cleanup = () => root.classList.remove('market-transaction-print');
    root.classList.add('market-transaction-print');
    window.addEventListener('afterprint', cleanup, { once: true });
    window.print();
  };

  const selectListingChannel = (channel: SaleChannel) => {
    setListingChannel(channel);
    if (channel === 'auction') setDirectVerified(false);
    setListingStep(2);
    setError('');
  };

  const updateBatch = (value: string) => {
    setBatchId(value);
    const batch = farmerBatches.find((item) => item.id === value);
    if (!batch) return;
    setListingEditorOpen(true);
    setCrop(batch.crop);
    setCategory(batch.category);
    setWeight(String(batch.weightKg));
    setFarmLocation(batch.location);
    setVariety(batch.crop);
    setHarvestConfirmed(false);
    setDirectVerified(false);
    const reference = marketReferenceFor(batch.crop, batch.category);
    setDirectPrice((reference.average * gradePriceMultiplier(batch.grade as CropGrade)).toFixed(2));
  };

  const revealBuyerContact = (lotId: string, bidderId: string) => {
    if (!user || !hasUserRole(user, 'farmer') || !data.lots.some((lot) => lot.id === lotId && lot.farmerId === user.id)) return;
    setRevealedBuyerContacts((current) => ({
      ...current,
      [lotId]: { bidderId, contact: getUserContactById(bidderId) ?? null },
    }));
  };

  const updatePhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    if (!file.type.startsWith('image/') || file.size > 8 * 1024 * 1024) {
      setError(c.photoError);
      event.target.value = '';
      return;
    }
    try {
      setSamplePhoto(await compressPhoto(file));
      setDirectVerified(false);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : c.photoError);
    }
  };

  const verifyLocation = () => {
    setError('');
    setLocationMatched(false);
    setDirectVerified(false);
    if (hasProfileCoordinates) {
      if (!navigator.geolocation) {
        setError(c.locationDenied);
        return;
      }
      navigator.geolocation.getCurrentPosition((position) => {
        const distance = distanceMeters(
          user!.location!.latitude!,
          user!.location!.longitude!,
          position.coords.latitude,
          position.coords.longitude,
        );
        if (distance <= 500) setLocationMatched(true);
        else setError(c.locationMismatch);
      }, () => setError(c.locationDenied), { enableHighAccuracy: true, timeout: 12_000, maximumAge: 0 });
      return;
    }
    if (profileAddress && addressConfirmation.trim().toLocaleLowerCase() === profileAddress.toLocaleLowerCase()) {
      setLocationMatched(true);
      return;
    }
    setError(c.locationMismatch);
  };

  const verifyDirectAuthentication = () => {
    setError('');
    const profileLocationMatches = !profileAddress || farmLocation.trim().toLocaleLowerCase() === profileAddress.toLocaleLowerCase();
    if (!samplePhoto || !variety.trim() || !isValidHarvestDate(harvestDate) || !harvestConfirmed || !locationMatched || !profileLocationMatches) {
      setError(c.authError);
      return;
    }
    setDirectVerified(true);
  };

  const publishListing = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (!user || !hasUserRole(user, 'farmer')) {
      requestFarmerAuth();
      return;
    }
    const numericWeight = Number(weight);
    const numericStarting = Number(startingBid);
    const numericIncrement = Number(minimumIncrement);
    const numericReserve = reservePrice.trim() ? Number(reservePrice) : undefined;
    const numericDirect = Number(directPrice);
    if (!crop.trim() || !Number.isFinite(numericWeight) || numericWeight <= 0 ||
      !farmLocation.trim() || !isValidHarvestDate(harvestDate)) {
      setError(c.requiredError);
      return;
    }
    if (listingChannel === 'auction' &&
      (!Number.isFinite(numericStarting) || numericStarting <= 0 ||
        !Number.isFinite(numericIncrement) || numericIncrement <= 0 ||
        (numericReserve !== undefined && (!Number.isFinite(numericReserve) || numericReserve < numericStarting)))) {
      setError(c.auctionError);
      return;
    }
    if (listingChannel === 'direct' && (!Number.isFinite(numericDirect) || numericDirect <= 0)) {
      setError(c.requiredError);
      return;
    }
    if (listingChannel === 'auction' && !selectedBatch && !directVerified) {
      setError(c.authError);
      return;
    }

    try {
      const latest = loadCropMarketplace();
      const nowDate = new Date();
      const grade: CropGrade = selectedBatch ? selectedBatch.grade as CropGrade : 'Ungraded';
      const authentication: CropAuthentication | undefined = selectedBatch ? {
        token: createAuthenticationToken(latest.lots),
        method: 'grading-batch',
        batchId: selectedBatch.id,
        seedVariety: selectedBatch.crop,
        harvestDate,
        verifiedAt: nowDate.toISOString(),
      } : listingChannel === 'auction' ? {
        token: createAuthenticationToken(latest.lots),
        method: 'sample-photo',
        seedVariety: variety.trim(),
        harvestDate,
        verifiedAt: nowDate.toISOString(),
        samplePhoto,
      } : undefined;
      const lot: CropSaleLot = {
        id: createMarketplaceId('KB-CROP'),
        farmerId: user.id,
        farmerName: user.fullName,
        crop: crop.trim(),
        category,
        weightKg: numericWeight,
        harvestDate,
        farmLocation: farmLocation.trim(),
        grade,
        sourceBatchId: selectedBatch?.id,
        channel: listingChannel,
        fulfillmentMode,
        status: listingChannel === 'auction' ? 'active' : 'available',
        authentication,
        ...(listingChannel === 'auction' ? {
          auction: {
            fulfillmentMode,
            startingBid: numericStarting,
            minimumIncrement: numericIncrement,
            ...(numericReserve !== undefined ? { reservePrice: numericReserve } : {}),
            durationMs,
            endsAt: new Date(nowDate.getTime() + durationMs).toISOString(),
            bids: [],
          },
        } : {
          direct: { fulfillmentMode, pricePerKg: numericDirect, remainingKg: numericWeight, fulfillment },
        }),
        createdAt: nowDate.toISOString(),
      };
      commit({ ...latest, lots: [lot, ...latest.lots] });
      changeChannelView(listingChannel);
      setBatchId('');
      setCrop('Potato');
      setCategory('Root Vegetables');
      setWeight('100');
      setHarvestDate(today());
      setFarmLocation(user.location?.address || '');
      setFulfillmentMode('platform-managed');
      setFulfillment('Local Collection Hub Drop-off');
      setVariety('');
      setSamplePhoto('');
      setHarvestConfirmed(false);
      setAddressConfirmation('');
      setLocationMatched(false);
      setDirectVerified(false);
      setListingStep(1);
      onToast(lang === 'bn' ? 'ফসলের তালিকা প্রকাশ হয়েছে।' : 'Crop listing published.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : c.submitError);
    }
  };

  const acceptHighestBid = (lot: CropSaleLot) => {
    if (!user || !hasUserRole(user, 'farmer') || user.id !== lot.farmerId) {
      requestFarmerAuth();
      return;
    }
    if (!lot.auction || lot.auction.bids.length === 0) return;
    const highest = bestBidAmount(lot);
    if (lot.auction.reservePrice !== undefined && highest < lot.auction.reservePrice) {
      setError(c.reserveError);
      return;
    }
    try {
      const latest = loadCropMarketplace();
      const target = latest.lots.find((item) => item.id === lot.id);
      if (!target || target.status !== 'active' || !target.auction || !target.auction.bids.length) return;
      const winner = [...target.auction.bids].sort((a, b) => b.amount - a.amount || Date.parse(a.createdAt) - Date.parse(b.createdAt))[0];
      const createdAt = new Date().toISOString();
      const mode = target.fulfillmentMode || target.auction.fulfillmentMode || 'platform-managed';
      const total = target.weightKg * winner.amount;
      const payout = calculatePayout(total, mode);
      const shippingFee = latest.standardShippingFee;
      const order: MarketOrder = {
        id: createMarketplaceId('KB-DEAL'),
        lotId: target.id,
        channel: 'auction',
        sellerId: target.farmerId,
        sellerName: target.farmerName,
        buyerId: winner.bidderId,
        buyerName: winner.bidderName,
        quantityKg: target.weightKg,
        unitPrice: winner.amount,
        total,
        fulfillment: mode === 'self-delivery' ? 'Farmer Personal Self-Delivery' : 'Local Collection Hub Drop-off',
        fulfillmentMode: mode,
        ...payout,
        shippingFee,
        buyerPayableTotal: total + payout.serviceChargeDeducted + shippingFee,
        buyerLocation: winner.bidderLocation || '',
        tracker: createFulfillmentTracker('auction', createdAt),
        createdAt,
      };
      commit({ ...latest, lots: latest.lots.map((item) => item.id === target.id ? { ...item, status: 'sold' } : item), orders: [order, ...latest.orders] });
      setFocusedOrderId(order.id);
      setTrackingChannel('auction');
      changeChannelView('tracking');
      onToast(lang === 'bn' ? 'নিলাম সম্পন্ন; চুক্তি ও পিকআপ রসিদ তৈরি হয়েছে।' : 'Auction completed; deal and pickup receipt generated.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : c.submitError);
    }
  };

  const moveToDirect = (lot: CropSaleLot) => {
    if (!user || !hasUserRole(user, 'farmer') || user.id !== lot.farmerId) {
      requestFarmerAuth();
      return;
    }
    if (!lot.auction || lot.status !== 'expired') return;
    try {
      const latest = loadCropMarketplace();
      const reference = marketReferenceFor(lot.crop, lot.category);
      const price = reference.average * gradePriceMultiplier(lot.grade);
      const mode = lot.fulfillmentMode || lot.auction.fulfillmentMode || 'platform-managed';
      commit({
        ...latest,
        lots: latest.lots.map((item) => item.id === lot.id ? {
          ...item,
          channel: 'direct',
          fulfillmentMode: mode,
          status: 'available',
          direct: {
            fulfillmentMode: mode,
            pricePerKg: price,
            remainingKg: item.weightKg,
            fulfillment: mode === 'self-delivery' ? 'Farmer Personal Self-Delivery' : 'Local Collection Hub Drop-off',
          },
        } : item),
      });
      changeChannelView('direct');
      onToast(lang === 'bn' ? 'ফসলটি সরাসরি বাজারে দেওয়া হয়েছে।' : 'Crop moved to the direct market.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : c.submitError);
    }
  };

  const placeBid = (event: FormEvent<HTMLFormElement>, lot: CropSaleLot) => {
    event.preventDefault();
    if (!hasMarketAccess || !user) {
      requestMarketplaceAuth();
      return;
    }
    const formData = new FormData(event.currentTarget);
    const amount = Number(formData.get('bidAmount'));
    try {
      const latest = loadCropMarketplace();
      const target = latest.lots.find((item) => item.id === lot.id);
      if (!target || target.status !== 'active' || !target.auction || Date.parse(target.auction.endsAt) <= Date.now()) {
        setError(c.expired);
        return;
      }
      if (target.farmerId === user.id) {
        setError(c.ownLot);
        return;
      }
      const minimum = bestBidAmount(target) + target.auction.minimumIncrement;
      if (!Number.isFinite(amount) || amount < minimum) {
        setError(c.bidError);
        return;
      }
      const bid = { id: createMarketplaceId('KB-BID'), bidderId: user.id, bidderName: user.fullName, bidderLocation: user.location?.address || '', amount, createdAt: new Date().toISOString() };
      commit({
        ...latest,
        lots: latest.lots.map((item) => item.id === target.id ? {
          ...item,
          auction: { ...target.auction!, bids: [...target.auction!.bids, bid] },
        } : item),
      });
      setBidDrafts((old) => ({ ...old, [target.id]: '' }));
      onToast(lang === 'bn' ? 'আপনার দর যোগ হয়েছে।' : 'Your bid has been placed.');
      event.currentTarget.reset();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : c.submitError);
    }
  };

  const buyDirect = (event: FormEvent<HTMLFormElement>, lot: CropSaleLot) => {
    event.preventDefault();
    if (!hasMarketAccess || !user) {
      requestMarketplaceAuth();
      return;
    }
    try {
      const latest = loadCropMarketplace();
      const target = latest.lots.find((item) => item.id === lot.id);
      if (!target || target.status !== 'available' || !target.direct) {
        setError(c.stockError);
        return;
      }
      if (target.farmerId === user.id) {
        setError(c.ownLot);
        return;
      }
      const quantityKg = Number(purchaseQuantities[target.id]);
      if (!Number.isFinite(quantityKg) || quantityKg <= 0 || quantityKg > target.direct.remainingKg) {
        setError(c.stockError);
        return;
      }
      setPendingDirectOrder({
        lotId: target.id,
        quantityKg,
        unitPrice: target.direct.pricePerKg,
        total: quantityKg * target.direct.pricePerKg,
        fulfillment: target.direct.fulfillment,
        fulfillmentMode: target.fulfillmentMode || 'platform-managed',
        shippingFee: latest.standardShippingFee,
        pin: generateOrderPin(),
        step: 1,
      });
      setError('');
      setEnteredPin('');
      setTermsConfirmed(false);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : c.submitError);
    }
  };

  const confirmDirectOrder = () => {
    if (!hasMarketAccess || !user) {
      requestMarketplaceAuth();
      return;
    }
    if (!user || !pendingDirectOrder || !termsConfirmed || enteredPin !== pendingDirectOrder.pin) return;
    try {
      const latest = loadCropMarketplace();
      const target = latest.lots.find((item) => item.id === pendingDirectOrder.lotId);
      if (!target || target.status !== 'available' || !target.direct ||
        pendingDirectOrder.quantityKg > target.direct.remainingKg ||
        target.direct.pricePerKg !== pendingDirectOrder.unitPrice ||
        target.direct.fulfillment !== pendingDirectOrder.fulfillment ||
        (target.fulfillmentMode || 'platform-managed') !== pendingDirectOrder.fulfillmentMode) {
        setError(c.stockError);
        setPendingDirectOrder(null);
        return;
      }
      if (target.farmerId === user.id) {
        setError(c.ownLot);
        setPendingDirectOrder(null);
        return;
      }
      const order = makeOrder(
        target,
        user,
        'direct',
        pendingDirectOrder.quantityKg,
        pendingDirectOrder.unitPrice,
        pendingDirectOrder.fulfillment,
        pendingDirectOrder.shippingFee,
      );
      const remainingKg = Math.max(0, target.direct.remainingKg - pendingDirectOrder.quantityKg);
      commit({
        ...latest,
        lots: latest.lots.map((item) => item.id === target.id ? {
          ...item,
          status: remainingKg === 0 ? 'sold-out' : 'available',
          direct: { ...target.direct!, remainingKg },
        } : item),
        orders: [order, ...latest.orders],
      });
      setPurchaseQuantities((old) => ({ ...old, [target.id]: '' }));
      setPendingDirectOrder(null);
      setFocusedOrderId(order.id);
      setTrackingChannel('direct');
      changeChannelView('tracking');
      onToast(lang === 'bn' ? `অর্ডার নিশ্চিত হয়েছে: ${order.id}` : `Order confirmed: ${order.id}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : c.submitError);
    }
  };

  const updateTracker = (orderId: string, transform: (tracker: FulfillmentTracker, order: MarketOrder) => FulfillmentTracker) => {
    if (!hasMarketAccess || !user) {
      onOpenAuth();
      return;
    }
    try {
      const latest = loadCropMarketplace();
      const target = latest.orders.find((order) => order.id === orderId);
      if (!target?.tracker || (target.sellerId !== user.id && target.buyerId !== user.id)) return;
      commit({
        ...latest,
        orders: latest.orders.map((order) => order.id === orderId
          ? { ...order, tracker: transform(order.tracker!, order) }
          : order),
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : c.submitError);
    }
  };

  const toggleTrackerSimulation = (order: MarketOrder) => {
    if (!hasMarketAccess || !user) {
      onOpenAuth();
      return;
    }
    if (!order.tracker) return;
    const starting = !order.tracker.simulateLive;
    const createdAt = new Date().toISOString();
    updateTracker(order.id, (tracker) => ({
      ...tracker,
      simulateLive: starting,
      updatedAt: createdAt,
      activity: [...tracker.activity, createTrackerActivity(starting ? 'simulation-started' : 'simulation-stopped', tracker.currentStage, createdAt)],
    }));
  };

  const advanceOrderStage = (order: MarketOrder) => {
    if (!user || !hasUserRole(user, 'farmer') || user.id !== order.sellerId || !order.tracker) return;
    const lastStage = order.channel === 'auction' ? 4 : 3;
    const nextStage = order.tracker.currentStage + 1;
    if (nextStage >= lastStage) return;
    const createdAt = new Date().toISOString();
    updateTracker(order.id, (tracker) => {
      const milestoneTimestamps = [...tracker.milestoneTimestamps];
      milestoneTimestamps[nextStage] = createdAt;
      const transitStage = order.channel === 'auction' ? 3 : 2;
      return {
        ...tracker,
        currentStage: nextStage,
        progressPercent: Math.max(tracker.progressPercent, (nextStage / lastStage) * 100),
        routeProgressPercent: nextStage === transitStage ? 0 : tracker.routeProgressPercent,
        etaSeconds: nextStage === transitStage ? (order.channel === 'auction' ? 30 * 60 : 15 * 60) : tracker.etaSeconds,
        milestoneTimestamps,
        activity: [...tracker.activity, createTrackerActivity('stage-advanced', nextStage, createdAt)],
        simulateLive: false,
        updatedAt: createdAt,
      };
    });
  };

  const confirmDelivery = (order: MarketOrder) => {
    if (!hasMarketAccess || !user || user.id !== order.buyerId || !order.tracker) return;
    const finalStage = order.channel === 'auction' ? 4 : 3;
    try {
      const latest = loadCropMarketplace();
      const target = latest.orders.find((item) => item.id === order.id);
      if (!target?.tracker || target.tracker.currentStage !== finalStage - 1) return;
      const createdAt = new Date().toISOString();
      const milestoneTimestamps = [...target.tracker.milestoneTimestamps];
      milestoneTimestamps[finalStage] = createdAt;
      const tracker: FulfillmentTracker = {
        ...target.tracker,
        currentStage: finalStage,
        progressPercent: 100,
        routeProgressPercent: 100,
        etaSeconds: 0,
        milestoneTimestamps,
        activity: [...target.tracker.activity, createTrackerActivity('delivered', finalStage, createdAt)],
        simulateLive: false,
        updatedAt: createdAt,
      };
      const completedOrder = { ...target, tracker };
      const alreadyRecorded = latest.transactions.some((transaction) => transaction.orderId === target.id);
      const shippingFee = target.shippingFee;
      const buyerPayableTotal = target.buyerPayableTotal;
      const lot = latest.lots.find((item) => item.id === target.lotId);
      const transaction: MarketplaceTransaction | null = !alreadyRecorded &&
        typeof shippingFee === 'number' && typeof buyerPayableTotal === 'number' ? {
        id: `KB-TXN-${target.id}`,
        orderId: target.id,
        lotId: target.lotId,
        channel: target.channel,
        crop: lot?.crop || target.lotId,
        sellerId: target.sellerId,
        sellerName: target.sellerName,
        buyerId: target.buyerId,
        buyerName: target.buyerName,
        productAmount: target.total,
        platformServiceCharge: getOrderPayout(target).serviceChargeDeducted,
        shippingFee,
        totalPayable: buyerPayableTotal,
        paymentMethod: 'not-recorded',
        paymentStatus: 'not-integrated',
        completedAt: createdAt,
      } : null;
      commit({
        ...latest,
        orders: latest.orders.map((item) => item.id === target.id ? completedOrder : item),
        transactions: transaction ? [transaction, ...latest.transactions] : latest.transactions,
      });
      if (!alreadyRecorded && !transaction) onToast(c.transactionNotRecordedLegacy);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : c.submitError);
    }
  };

  const switchOrderToSelfDelivery = (order: MarketOrder) => {
    if (!user || !hasUserRole(user, 'farmer') || user.id !== order.sellerId || !order.tracker || order.fulfillmentMode !== 'platform-managed') return;
    try {
      const latest = loadCropMarketplace();
      const target = latest.orders.find((item) => item.id === order.id);
      if (!target?.tracker || target.sellerId !== user.id || target.fulfillmentMode !== 'platform-managed') return;
      const transitStage = target.channel === 'auction' ? 3 : 2;
      if (target.tracker.currentStage >= transitStage) return;
      const createdAt = new Date().toISOString();
      const payout = calculatePayout(target.total, 'self-delivery');
      commit({
        ...latest,
        orders: latest.orders.map((item) => item.id === order.id ? {
          ...item,
          fulfillment: 'Farmer Personal Self-Delivery',
          fulfillmentMode: 'self-delivery',
          ...payout,
          buyerPayableTotal: target.total + payout.serviceChargeDeducted + (target.shippingFee || 0),
          tracker: {
            ...target.tracker!,
            activity: [...target.tracker!.activity, createTrackerActivity('fulfillment-changed', target.tracker!.currentStage, createdAt)],
            updatedAt: createdAt,
          },
        } : item),
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : c.submitError);
    }
  };

  const switchLotToSelfDelivery = (lot: CropSaleLot) => {
    if (!user || !hasUserRole(user, 'farmer') || user.id !== lot.farmerId) return;
    try {
      const latest = loadCropMarketplace();
      const target = latest.lots.find((item) => item.id === lot.id);
      if (!target || target.farmerId !== user.id || target.fulfillmentMode === 'self-delivery' ||
        (target.channel === 'auction' && target.status !== 'active') ||
        (target.channel === 'direct' && target.status !== 'available')) return;
      commit({
        ...latest,
        lots: latest.lots.map((item) => item.id === target.id ? {
          ...item,
          fulfillmentMode: 'self-delivery',
          ...(item.auction ? { auction: { ...item.auction, fulfillmentMode: 'self-delivery' } } : {}),
          ...(item.direct ? {
            direct: {
              ...item.direct,
              fulfillmentMode: 'self-delivery',
              fulfillment: 'Farmer Personal Self-Delivery',
            },
          } : {}),
        } : item),
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : c.submitError);
    }
  };

  const useAveragePrice = () => {
    const selectedGrade: CropGrade = selectedBatch ? selectedBatch.grade as CropGrade : 'Ungraded';
    const average = marketReferenceFor(crop, category).average * gradePriceMultiplier(selectedGrade);
    setDirectPrice(average.toFixed(2));
  };

  const auctionLots = data.lots.filter((lot) => lot.channel === 'auction' && (lot.status === 'active' || lot.status === 'sold' || lot.status === 'expired'));
  const directLots = data.lots.filter((lot) => lot.channel === 'direct' && (lot.status === 'available' || lot.status === 'sold-out'));
  const trackerOrders = myOrders.filter((order) => order.tracker).sort((a, b) => {
    if (a.id === focusedOrderId) return -1;
    if (b.id === focusedOrderId) return 1;
    return Date.parse(b.createdAt) - Date.parse(a.createdAt);
  });
  const visibleTrackerOrders = trackerOrders.filter((order) => order.channel === trackingChannel);
  const pendingLot = pendingDirectOrder ? data.lots.find((lot) => lot.id === pendingDirectOrder.lotId) : undefined;
  const pendingPayout = pendingDirectOrder ? calculatePayout(pendingDirectOrder.total, pendingDirectOrder.fulfillmentMode) : undefined;
  const pendingBuyerTotal = pendingDirectOrder
    ? pendingDirectOrder.total + (pendingPayout?.serviceChargeDeducted || 0) + pendingDirectOrder.shippingFee
    : 0;
  const pinMatches = Boolean(pendingDirectOrder && enteredPin === pendingDirectOrder.pin);
  const myActiveAuctionCount = ownLots.filter((lot) => lot.channel === 'auction' && lot.status === 'active').length;
  const myDirectStock = ownLots.filter((lot) => lot.channel === 'direct' && lot.status === 'available').reduce((sum, lot) => sum + (lot.direct?.remainingKg || 0), 0);

  const renderTracker = (order: MarketOrder) => {
    const tracker = order.tracker;
    if (!tracker) return null;
    const lot = data.lots.find((item) => item.id === order.lotId);
    const orderMode = order.fulfillmentMode || 'legacy';
    const orderPayout = getOrderPayout(order);
    const stages = order.channel === 'auction'
      ? lang === 'bn'
        ? ['নিলাম জিতেছেন ও চুক্তি নিশ্চিত', 'ফসল সংগ্রহ ও সিল করা', 'পাঠানোর আগে ওজন ও মান যাচাই', orderMode === 'self-delivery' ? 'কৃষকের নিজস্ব ডেলিভারি পথে' : 'ক্রেতার পথে', 'পণ্য পৌঁছেছে; পেমেন্ট রেকর্ড নেই']
        : ['Auction won & deal confirmed', 'Lot harvesting & tamper-proof sealing', 'Pre-dispatch weight & grade check', orderMode === 'self-delivery' ? 'Farmer Personal Delivery En Route' : 'In transit to buyer', 'Delivered; payment not recorded']
      : lang === 'bn'
        ? ['দুই ধাপে যাচাইকৃত অর্ডার নিশ্চিত', 'ওজন ও প্যাকিং', orderMode === 'self-delivery' ? 'কৃষকের নিজস্ব ডেলিভারি পথে' : order.fulfillment === 'Farm-Gate Pickup' ? 'পণ্য পাঠানো হয়েছে' : 'স্থানীয় সংগ্রহ কেন্দ্রে প্রস্তুত', 'পণ্য সংগ্রহ / পৌঁছেছে']
        : ['Double-verified market order confirmed', 'Order weighing & packing', orderMode === 'self-delivery' ? 'Farmer Personal Delivery En Route' : order.fulfillment === 'Farm-Gate Pickup' ? 'Out for delivery' : 'Ready at Local Collection Hub', 'Order picked up / delivered'];
    const finalStage = stages.length - 1;
    const transitStage = order.channel === 'auction' ? 3 : 2;
    const fulfilled = tracker.currentStage === finalStage;
    const shippingStatus = fulfilled
      ? c.deliveredStatus
      : tracker.currentStage >= transitStage
        ? c.inTransitStatus
        : tracker.currentStage > 0
          ? c.processingStatus
          : c.confirmedStatus;
    const eventLabel = (type: string) => ({
      confirmed: c.activityConfirmed,
      'stage-advanced': c.activityAdvanced,
      'simulation-started': c.activitySimulationStarted,
      'simulation-stopped': c.activitySimulationStopped,
      delivered: c.activityDelivered,
      'fulfillment-changed': c.activityFulfillmentChanged,
    }[type] || c.activityAdvanced);
    const hubLocation = order.fulfillment === 'Local Collection Hub Drop-off'
      ? `${c.hubLocationPending} · ${lot?.farmLocation || ''}`
      : lot?.farmLocation || '';
    return <Card key={order.id} className={`p-4 sm:p-5 ${order.id === focusedOrderId ? 'border-emerald-300 ring-2 ring-emerald-100' : ''}`}>
      {order.id === focusedOrderId && <div className="mb-4 rounded-xl border border-emerald-100 bg-emerald-50 p-3">
        <p className="text-[10px] font-extrabold uppercase tracking-wide text-emerald-700">{c.trackerReceipt}</p>
        <p className="mt-1 text-sm font-extrabold text-emerald-950">{order.channel === 'auction' ? c.receipt : c.orderReceipt} · {order.id}</p>
        <p className="mt-1 text-xs text-emerald-900">{lot?.crop || order.lotId} · {order.quantityKg} kg · {c.grossSaleValue}: {money(order.total, lang)}</p>
      </div>}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="text-[10px] font-extrabold uppercase tracking-wide text-emerald-700">{c.trackingId}</p><h3 className="mt-1 text-lg font-black text-slate-900">{tracker.id}</h3><p className="mt-1 text-xs text-slate-500">{lot?.crop || order.lotId} · {order.channel === 'auction' ? c.auction : c.direct}</p></div>
        <div className="flex flex-wrap gap-2"><SmallTag tone={orderMode === 'self-delivery' ? 'green' : 'amber'}>{orderMode === 'self-delivery' ? c.selfFeeBadge : orderMode === 'platform-managed' ? c.platformFeeBadge : c.legacyFeeBadge}</SmallTag><SmallTag tone={fulfilled ? 'green' : 'blue'}>{fulfilled ? stages[finalStage] : `${c.stage} ${tracker.currentStage + 1}/${stages.length}`}</SmallTag></div>
      </div>
      <div className="mt-4 grid gap-2 rounded-xl bg-slate-50 p-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
        <p><strong>{c.orderId}:</strong> {order.id}</p>
        <p><strong>{c.seller}:</strong> {order.sellerName}</p>
        <p><strong>{c.buyerLabel}:</strong> {order.buyerName}</p>
        <p><strong>{c.shippingFee} ({c.shippingPayer}):</strong> {order.shippingFee === undefined ? c.notAvailable : money(order.shippingFee, lang)}</p>
        <p><strong>{c.buyerPayable}:</strong> {order.buyerPayableTotal === undefined ? c.notAvailable : money(order.buyerPayableTotal, lang)}</p>
        <p><strong>{c.paymentStatus}:</strong> {c.paymentNotRecorded}</p>
        <p><strong>{c.paymentMethod}:</strong> {c.paymentNotRecorded}</p>
        <p><strong>{c.shippingStatus}:</strong> {shippingStatus}</p>
        {order.channel === 'auction' ? <>
          <p><strong>{c.auctionId}:</strong> {order.lotId}</p>
          <p><strong>{c.winningBidTotal}:</strong> {money(order.unitPrice, lang)}/kg</p>
          <p><strong>{c.winningBidTotal}:</strong> {money(order.total, lang)}</p>
          <p><strong>{c.quantity}:</strong> {order.quantityKg} kg</p>
          <p><strong>{c.grade}:</strong> {lot?.grade === 'Ungraded' ? c.ungraded : `Grade ${lot?.grade || '—'}`}</p>
          <p><strong>{c.grossSaleValue}:</strong> {money(order.total, lang)}</p>
          <p><strong>{c.serviceCharge} ({orderPayout.serviceChargePercent}%):</strong> {money(orderPayout.serviceChargeDeducted, lang)}</p>
          <p><strong>{c.netPayout}:</strong> {money(orderPayout.netFarmerPayout, lang)}</p>
          <p><strong>{c.token}:</strong> {lot?.authentication?.token || '—'}</p>
          <p><strong>{c.seller}:</strong> {lot?.farmLocation || '—'}</p>
          <p><strong>{c.buyerDestination}:</strong> {order.buyerLocation || c.buyerLocationUnavailable}</p>
        </> : <>
          <p><strong>{c.quantity}:</strong> {order.quantityKg} kg</p>
          <p><strong>{c.lockedPrice}:</strong> {money(order.unitPrice, lang)}/kg</p>
          <p><strong>{c.grossSaleValue}:</strong> {money(order.total, lang)}</p>
          <p><strong>{c.serviceCharge} ({orderPayout.serviceChargePercent}%):</strong> {money(orderPayout.serviceChargeDeducted, lang)}</p>
          <p><strong>{c.netPayout}:</strong> {money(orderPayout.netFarmerPayout, lang)}</p>
          <p><strong>{c.fulfillment}:</strong> {order.fulfillment === 'Farmer Personal Self-Delivery' ? c.selfFeeBadge : order.fulfillment === 'Farm-Gate Pickup' ? c.pickup : c.hubDrop}</p>
          <p className="sm:col-span-2"><strong>{c.fulfillmentLocation}:</strong> {hubLocation}</p>
        </>}
        {order.channel === 'auction' && <><p><strong>{c.vehicle}:</strong> {tracker.vehicleId}</p><p><strong>{c.driver}:</strong> {tracker.driverId}</p></>}
      </div>
      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between text-[10px] font-bold text-slate-500"><span>{c.progress}</span><span>{Math.round(tracker.progressPercent)}%</span></div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-700" style={{ width: `${tracker.progressPercent}%` }} /></div>
        <ol className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
          {stages.map((label, index) => {
            const complete = index <= tracker.currentStage;
            return <li key={`${order.id}-${index}`} className="flex items-start gap-2">
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-black ${complete ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-400'}`}>{complete ? <Check size={13} /> : index + 1}</span>
              <span><span className={`block text-[10px] font-bold leading-4 ${index === tracker.currentStage ? 'text-emerald-800' : 'text-slate-500'}`}>{label}</span><span className="mt-0.5 block text-[9px] text-slate-400">{tracker.milestoneTimestamps[index] ? formatDateTime(tracker.milestoneTimestamps[index]!, lang) : c.pending}</span></span>
            </li>;
          })}
        </ol>
      </div>
      {tracker.currentStage >= transitStage && <div className="mt-4 rounded-xl border border-sky-100 bg-sky-50 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-extrabold text-sky-950">{c.routeProgress}</p><p className="text-xs font-black text-sky-800">{Math.round(tracker.routeProgressPercent)}%</p></div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-sky-600 transition-all duration-700" style={{ width: `${tracker.routeProgressPercent}%` }} /></div>
        <p className="mt-2 text-[10px] leading-4 text-sky-900">{lot?.farmLocation || '—'} → {order.channel === 'auction' || order.fulfillmentMode === 'self-delivery' ? order.buyerLocation || c.buyerLocationUnavailable : order.fulfillment === 'Farm-Gate Pickup' ? order.buyerLocation || c.buyerLocationUnavailable : c.hubLocationPending}</p>
        {order.channel === 'auction' && <p className="mt-1 text-[10px] text-sky-900">{c.vehicle}: {tracker.vehicleId} · {c.driver}: {tracker.driverId}</p>}
        <p className="mt-1 text-[10px] font-bold text-sky-900">{order.fulfillment === 'Local Collection Hub Drop-off' ? `${c.pickupWindow}: ${tracker.etaSeconds ? formatCountdown(tracker.etaSeconds, lang) : c.pending}` : `${c.eta}: ${tracker.etaSeconds ? formatCountdown(tracker.etaSeconds, lang) : c.pending}`}</p>
      </div>}
      <div className="mt-4 flex flex-wrap gap-2">
        {!fulfilled && hasMarketAccess && (user?.id === order.sellerId || user?.id === order.buyerId) && <button type="button" onClick={() => toggleTrackerSimulation(order)} className={`rounded-lg px-3 py-2 text-xs font-extrabold ${tracker.simulateLive ? 'bg-amber-100 text-amber-900' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}>{tracker.simulateLive ? c.simulationOn : c.simulateProgress}</button>}
        {hasUserRole(user, 'farmer') && user?.id === order.sellerId && orderMode === 'platform-managed' && tracker.currentStage < transitStage && <button type="button" onClick={() => switchOrderToSelfDelivery(order)} className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-800 hover:bg-emerald-100">{c.switchSelfDelivery}</button>}
        {hasUserRole(user, 'farmer') && user?.id === order.sellerId && tracker.currentStage < finalStage - 1 && <button type="button" onClick={() => advanceOrderStage(order)} className="rounded-lg bg-emerald-800 px-3 py-2 text-xs font-extrabold text-white hover:bg-emerald-900">{c.advanceStage}</button>}
        {hasMarketAccess && user?.id === order.buyerId && tracker.currentStage === finalStage - 1 && <button type="button" onClick={() => confirmDelivery(order)} className="rounded-lg bg-sky-700 px-3 py-2 text-xs font-extrabold text-white hover:bg-sky-800">{c.confirmDelivery}</button>}
      </div>
      <div className="mt-4 border-t border-slate-100 pt-3">
        <p className="text-xs font-extrabold text-slate-700">{c.activityLog}</p>
        <ol className="mt-2 space-y-2">{[...tracker.activity].reverse().slice(0, 6).map((activity) => <li key={activity.id} className="flex flex-wrap justify-between gap-2 text-[10px] text-slate-500"><span>{eventLabel(activity.type)} · {stages[activity.stage]}</span><span>{formatDateTime(activity.createdAt, lang)}</span></li>)}</ol>
      </div>
    </Card>;
  };

  return <div className="space-y-5">
    <Card className="overflow-hidden">
      <div className="border-b border-emerald-100 bg-gradient-to-br from-emerald-50/90 via-white to-white p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-2xl">
            <SmallTag tone="green"><Sprout size={13} /> {buyerMode ? c.buyerTitle : c.title}</SmallTag>
            <p className="mt-2 text-sm leading-6 text-slate-600">{buyerMode ? c.buyerSubtitle : c.subtitle}</p>
            <p className="mt-1 text-[11px] leading-5 text-slate-400">{c.demoNote}</p>
          </div>
        </div>
        {!buyerMode && <nav aria-label={lang === 'bn' ? 'বাজারের বিভাগ' : 'Marketplace sections'} className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          <button type="button" aria-pressed={channelView === 'marketplace'} onClick={() => changeChannelView('marketplace')} className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-extrabold transition ${channelView === 'marketplace' ? 'bg-emerald-800 text-white shadow-sm' : 'border border-emerald-100 bg-white text-slate-600 hover:bg-emerald-50'}`}><Sprout size={15} />{c.marketplaceTab}</button>
          <button type="button" aria-pressed={channelView === 'auction'} onClick={() => changeChannelView('auction')} className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-extrabold transition ${channelView === 'auction' ? 'bg-emerald-800 text-white shadow-sm' : 'border border-emerald-100 bg-white text-slate-600 hover:bg-emerald-50'}`}><Timer size={15} />{c.auction}</button>
          <button type="button" aria-pressed={channelView === 'direct'} onClick={() => changeChannelView('direct')} className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-extrabold transition ${channelView === 'direct' ? 'bg-emerald-800 text-white shadow-sm' : 'border border-emerald-100 bg-white text-slate-600 hover:bg-emerald-50'}`}><Tag size={15} />{c.direct}</button>
          <button type="button" aria-pressed={channelView === 'tracking'} onClick={() => changeChannelView('tracking')} className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-extrabold transition ${channelView === 'tracking' ? 'bg-emerald-800 text-white shadow-sm' : 'border border-emerald-100 bg-white text-slate-600 hover:bg-emerald-50'}`}><Truck size={15} />{c.trackingTab}</button>
          <button type="button" aria-pressed={channelView === 'transactions'} onClick={() => changeChannelView('transactions')} className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-extrabold transition ${channelView === 'transactions' ? 'bg-emerald-800 text-white shadow-sm' : 'border border-emerald-100 bg-white text-slate-600 hover:bg-emerald-50'}`}><PackageCheck size={15} />{c.transactionsTab}</button>
        </nav>}
      </div>

      {channelView === 'marketplace' && !buyerMode && <section className="border-b border-slate-100 p-5 sm:p-6">
        <SectionTitle title={c.listCrop} subtitle={c.listDescription} />
        <div className="grid gap-4 lg:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.8fr)]">
          <aside className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-emerald-950">{c.gradedCropList}</h3>
              <SmallTag tone="green">{farmerBatches.length.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-BD')}</SmallTag>
            </div>
            {hasUserRole(user, 'farmer') ? farmerBatches.length ? <ul className="mt-3 space-y-2">
              {farmerBatches.map((batch) => <li key={batch.id}>
                <button type="button" aria-pressed={batchId === batch.id} onClick={() => { updateBatch(batch.id); setListingStep(1); }} className={`w-full rounded-xl border p-3 text-left transition ${batchId === batch.id ? 'border-emerald-600 bg-white shadow-sm ring-1 ring-emerald-100' : 'border-emerald-100 bg-white/80 hover:border-emerald-300 hover:bg-white'}`}>
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-extrabold text-slate-800">{batch.crop}</span>
                    <SmallTag tone={gradeTone[batch.grade as CropGrade]}>{lang === 'bn' ? `গ্রেড ${batch.grade}` : `Grade ${batch.grade}`}</SmallTag>
                  </span>
                  <span className="mt-1 block text-[10px] font-semibold text-slate-500">{batch.id} · {batch.weightKg.toLocaleString()} kg · {categoryLabel(batch.category, lang)}</span>
                  <span className="mt-1 block text-[10px] text-slate-400">{new Date(batch.timestamp).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-BD')}</span>
                </button>
              </li>)}
            </ul> : <p className="mt-3 rounded-xl bg-white p-3 text-xs leading-5 text-slate-600">{c.noGradedCrops}</p> : <p className="mt-3 rounded-xl bg-white p-3 text-xs leading-5 text-slate-600">{c.loginPrompt}</p>}
          </aside>

          <div className="min-w-0 rounded-2xl border border-slate-100 bg-white p-4 sm:p-5">
            {hasUserRole(user, 'farmer') && listingEditorOpen ? <>
              {selectedBatch && <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3">
                <div><p className="text-[10px] font-extrabold uppercase tracking-wide text-emerald-700">{c.selectedCrop}</p><p className="mt-1 text-sm font-extrabold text-slate-800">{selectedBatch.crop} · {selectedBatch.id}</p></div>
                <SmallTag tone={gradeTone[selectedBatch.grade as CropGrade]}>{lang === 'bn' ? `গ্রেড ${selectedBatch.grade}` : `Grade ${selectedBatch.grade}`}</SmallTag>
              </div>}
              <form onSubmit={publishListing} className="space-y-4">
          <div aria-hidden={listingStep !== 1} className={`market-workflow-panel ${listingStep === 1 ? 'market-workflow-panel-active' : ''}`}>
          <div className="market-workflow-panel-content rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
          <fieldset disabled={listingStep !== 1} className="contents">
            <div><p className="text-sm font-extrabold text-emerald-950">{c.workflowStepOne}</p><p className="mt-1 text-xs leading-5 text-slate-600">{c.selectChannelPrompt}</p></div>
            <fieldset>
              <legend className="sr-only">{c.chooseChannel}</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className={`flex min-h-20 cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm font-bold transition ${listingChannel === 'auction' ? 'border-emerald-600 bg-white text-emerald-950 ring-1 ring-emerald-100' : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300'}`}>
                  <input type="radio" name="listingChannel" checked={listingChannel === 'auction'} onChange={() => selectListingChannel('auction')} onClick={() => { if (listingChannel === 'auction') selectListingChannel('auction'); }} className="mt-0.5 accent-emerald-700" />
                  <span>{c.auctionGate}</span>
                </label>
                <label className={`flex min-h-20 cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm font-bold transition ${listingChannel === 'direct' ? 'border-emerald-600 bg-white text-emerald-950 ring-1 ring-emerald-100' : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300'}`}>
                  <input type="radio" name="listingChannel" checked={listingChannel === 'direct'} onChange={() => selectListingChannel('direct')} onClick={() => { if (listingChannel === 'direct') selectListingChannel('direct'); }} className="mt-0.5 accent-emerald-700" />
                  <span>{c.directChannel}</span>
                </label>
              </div>
            </fieldset>
          </fieldset>
          </div>
          </div>
          <div aria-hidden={listingStep !== 2} className={`market-workflow-panel ${listingStep === 2 ? 'market-workflow-panel-active' : ''}`}>
          <div className="market-workflow-panel-content space-y-4">
          <fieldset disabled={listingStep !== 2} className="contents">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-3">
            <div><p className="text-[10px] font-extrabold uppercase tracking-wide text-emerald-700">{c.workflowStepTwo}</p><p className="mt-1 text-xs font-bold text-emerald-950">{listingChannel === 'auction' ? c.auctionGate : c.directChannel}</p></div>
            <button type="button" onClick={() => setListingStep(1)} className="rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs font-extrabold text-emerald-800 hover:bg-emerald-50">{c.changeChannel}</button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-bold text-slate-600">{c.existingBatch}
              <select value={batchId} onChange={(event) => updateBatch(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500">
                <option value="">{c.manual}</option>
                {farmerBatches.map((batch) => <option key={batch.id} value={batch.id}>{batch.id} · {batch.crop} · Grade {batch.grade}</option>)}
              </select>
              <span className="mt-1 block text-[10px] font-medium leading-4 text-slate-400">{c.batchHelp}</span>
            </label>
            <label className="text-xs font-bold text-slate-600">{c.farmLocation}
              <input value={farmLocation} onChange={(event) => { setFarmLocation(event.target.value); setLocationMatched(false); setDirectVerified(false); }} required className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500" />
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-xs font-bold text-slate-600">{c.crop}
              <input value={crop} onChange={(event) => { setCrop(event.target.value); setDirectVerified(false); }} disabled={Boolean(selectedBatch)} required className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 disabled:bg-slate-50" />
            </label>
            <label className="text-xs font-bold text-slate-600">{c.category}
              <select value={category} onChange={(event) => { setCategory(event.target.value as typeof category); setDirectVerified(false); }} disabled={Boolean(selectedBatch)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 disabled:bg-slate-50">
                {cropCategories.map((item) => <option key={item} value={item}>{categoryLabel(item, lang)}</option>)}
              </select>
            </label>
            <label className="text-xs font-bold text-slate-600">{c.weight}
              <input type="number" min="0.01" step="0.01" value={weight} onChange={(event) => { setWeight(event.target.value); setDirectVerified(false); }} disabled={Boolean(selectedBatch)} required className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 disabled:bg-slate-50" />
            </label>
            <label className="text-xs font-bold text-slate-600">{c.harvest}
              <input type="date" max={today()} value={harvestDate} onChange={(event) => { setHarvestDate(event.target.value); setHarvestConfirmed(false); setDirectVerified(false); }} required className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500" />
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-600">{c.grade}:</span>
            <SmallTag tone={gradeTone[selectedBatch ? selectedBatch.grade as CropGrade : 'Ungraded']}>{selectedBatch ? `Grade ${selectedBatch.grade}` : c.ungraded}</SmallTag>
          </div>
          {(listingChannel === 'direct' || selectedBatch || directVerified) && <fieldset>
            <legend className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-600">{c.fulfillmentMode}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              <label className={`flex cursor-pointer items-start gap-2 rounded-xl border p-3 text-xs font-bold ${fulfillmentMode === 'self-delivery' ? 'border-emerald-600 bg-emerald-50 text-emerald-950' : 'border-slate-200 text-slate-600'}`}>
                <input type="radio" name="fulfillmentMode" checked={fulfillmentMode === 'self-delivery'} onChange={() => changeFulfillmentMode('self-delivery')} className="mt-0.5 accent-emerald-700" />
                <span>{c.selfDeliveryOption}</span>
              </label>
              <label className={`flex cursor-pointer items-start gap-2 rounded-xl border p-3 text-xs font-bold ${fulfillmentMode === 'platform-managed' ? 'border-emerald-600 bg-emerald-50 text-emerald-950' : 'border-slate-200 text-slate-600'}`}>
                <input type="radio" name="fulfillmentMode" checked={fulfillmentMode === 'platform-managed'} onChange={() => changeFulfillmentMode('platform-managed')} className="mt-0.5 accent-emerald-700" />
                <span>{c.platformDeliveryOption}</span>
              </label>
            </div>
          </fieldset>}
          {(listingChannel === 'direct' || selectedBatch || directVerified) && <Card className="grid gap-3 border-emerald-100 bg-emerald-50/60 p-4 sm:grid-cols-4">
            <div className="sm:col-span-4"><p className="text-xs font-extrabold text-emerald-950">{c.earningsEstimator}</p><p className="mt-1 text-[10px] text-slate-500">{estimatorWeight} kg × {money(estimatorPrice, lang)}/kg · {fulfillmentMode === 'self-delivery' ? c.selfFeeBadge : c.platformFeeBadge}</p></div>
            <div><p className="text-[10px] font-bold text-slate-500">{c.grossSaleValue}</p><p className="mt-1 text-sm font-extrabold text-slate-800">{money(estimatorGross, lang)}</p></div>
            <div><p className="text-[10px] font-bold text-slate-500">{c.feePercent}</p><p className="mt-1 text-sm font-extrabold text-slate-800">{estimatorPayout.serviceChargePercent}%</p></div>
            <div><p className="text-[10px] font-bold text-slate-500">{c.serviceCharge}</p><p className="mt-1 text-sm font-extrabold text-rose-700">−{money(estimatorPayout.serviceChargeDeducted, lang)}</p></div>
            <div><p className="text-[10px] font-bold text-slate-500">{c.netPayout}</p><p className="mt-1 text-sm font-black text-emerald-800">{money(estimatorPayout.netFarmerPayout, lang)}</p></div>
          </Card>}

          {listingChannel === 'auction' && <div className="space-y-4 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
            <div className="flex items-start gap-2 text-sm font-extrabold text-emerald-950"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-emerald-700" />{c.authTitle}</div>
            {selectedBatch ? <p className="rounded-xl bg-white p-3 text-xs leading-5 text-emerald-900"><BadgeCheck size={15} className="mr-1 inline" />{c.batchAuth} · {selectedBatch.id}</p> : <>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-bold text-slate-600">{c.variety}
                  <input value={variety} onChange={(event) => { setVariety(event.target.value); setDirectVerified(false); }} required className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500" />
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-emerald-200 bg-white p-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-800"><Camera size={18} /></span>
                  <span className="min-w-0 flex-1"><span className="block text-xs font-bold text-slate-700">{c.sample}</span><span className="mt-1 block text-[10px] text-slate-400">{c.sampleHelp}</span></span>
                  <input type="file" accept="image/*" capture="environment" onChange={updatePhoto} className="sr-only" />
                </label>
              </div>
              {samplePhoto && <img src={samplePhoto} alt="Uploaded crop sample preview" className="h-28 rounded-xl border border-emerald-100 object-cover" />}
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700"><input type="checkbox" checked={harvestConfirmed} onChange={(event) => { setHarvestConfirmed(event.target.checked); setDirectVerified(false); }} className="h-4 w-4 accent-emerald-700" />{c.harvestConfirm}</label>
              <div className="rounded-xl border border-white bg-white p-3">
                <p className="text-xs leading-5 text-slate-600">{hasProfileCoordinates ? c.gpsReady : c.addressReady}</p>
                {!hasProfileCoordinates && <label className="mt-2 block text-xs font-bold text-slate-600">{c.addressConfirm}<input value={addressConfirmation} onChange={(event) => { setAddressConfirmation(event.target.value); setLocationMatched(false); setDirectVerified(false); }} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500" /></label>}
                <button type="button" onClick={verifyLocation} className="mt-3 rounded-lg border border-emerald-200 px-3 py-2 text-xs font-extrabold text-emerald-800 hover:bg-emerald-50">{c.verifyLocation}</button>
                {locationMatched && <p role="status" className="mt-2 text-xs font-bold text-emerald-700"><Check size={14} className="mr-1 inline" />{c.locationMatch}</p>}
              </div>
              {directVerified && <p role="status" className="text-xs font-bold text-emerald-700">{c.verifiedMessage}</p>}
              <button type="button" onClick={verifyDirectAuthentication} className="rounded-xl border border-emerald-700 bg-white px-4 py-2.5 text-xs font-extrabold text-emerald-800 hover:bg-emerald-50">{c.authTitle}</button>
            </>}
            {(selectedBatch || directVerified) && <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="text-xs font-bold text-slate-600">{c.startingBid}<input type="number" min="0.01" step="0.01" value={startingBid} onChange={(event) => setStartingBid(event.target.value)} required className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm" /></label>
              <label className="text-xs font-bold text-slate-600">{c.increment}<input type="number" min="0.01" step="0.01" value={minimumIncrement} onChange={(event) => setMinimumIncrement(event.target.value)} required className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm" /></label>
              <label className="text-xs font-bold text-slate-600">{c.reserve}<input type="number" min={startingBid} step="0.01" value={reservePrice} onChange={(event) => setReservePrice(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm" /></label>
              <label className="text-xs font-bold text-slate-600">{c.duration}
                <select value={durationMs} onChange={(event) => setDurationMs(Number(event.target.value))} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm">
                  <option value={2 * 60 * 1000}>{c.twoMinutes}</option><option value={6 * 60 * 60 * 1000}>{c.sixHours}</option><option value={12 * 60 * 60 * 1000}>{c.twelveHours}</option><option value={24 * 60 * 60 * 1000}>{c.oneDay}</option>
                </select>
              </label>
            </div>}
          </div>}

          {listingChannel === 'direct' && <div className="grid gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 sm:grid-cols-3">
            <label className="text-xs font-bold text-slate-600">{c.directPrice}
              <input type="number" min="0.01" step="0.01" value={directPrice} onChange={(event) => setDirectPrice(event.target.value)} required className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm" />
            </label>
            <div className="flex items-end"><button type="button" onClick={useAveragePrice} className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2.5 text-xs font-extrabold text-emerald-800 hover:bg-emerald-50">{c.useAverage}</button></div>
            {fulfillmentMode === 'platform-managed' ? <label className="text-xs font-bold text-slate-600">{c.fulfillment}
              <select value={fulfillment} onChange={(event) => setFulfillment(event.target.value as FulfillmentMethod)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm">
                <option value="Farm-Gate Pickup">{c.pickup}</option><option value="Local Collection Hub Drop-off">{c.hubDrop}</option>
              </select>
            </label> : <div className="flex items-end"><SmallTag tone="green">{c.selfFeeBadge}</SmallTag></div>}
          </div>}

          {(error || loadError) && <p role="alert" className="rounded-xl border border-rose-100 bg-rose-50 p-3 text-xs font-semibold text-rose-700">{error || loadError}</p>}
          <button type="submit" disabled={Boolean(loadError) || (listingChannel === 'auction' && !selectedBatch && !directVerified)} className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50">
            {listingChannel === 'auction' ? <ShieldCheck size={17} /> : <PackageCheck size={17} />}{listingChannel === 'auction' ? c.publishAuction : c.publishDirect}
          </button>
          </fieldset>
          </div>
          </div>
        </form>
            </> : <div className="flex min-h-64 flex-col items-center justify-center rounded-xl bg-slate-50 px-5 py-8 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-100 text-emerald-800"><Sprout size={24} /></span>
          <p className="mt-4 max-w-xl text-sm leading-6 text-slate-600">{c.gradedIntro}</p>
          {!hasUserRole(user, 'farmer') && <p className="mt-2 text-xs text-slate-500">{c.loginPrompt}</p>}
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={onOpenQuality} className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-emerald-900"><Sprout size={15} />{c.addGradedCrop}</button>
            {hasUserRole(user, 'farmer') ? <button type="button" onClick={() => { setBatchId(''); setListingStep(1); setListingEditorOpen(true); }} className="rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-extrabold text-emerald-800 transition hover:bg-emerald-50">{c.manualListing}</button> : <button type="button" onClick={requestFarmerAuth} className="rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-extrabold text-emerald-800 hover:bg-emerald-50">{c.login}</button>}
          </div>
            </div>}
          </div>
        </div>
        {isMarketplaceAdmin && <form onSubmit={saveStandardShippingFee} className="mt-5 grid gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <label className="text-xs font-bold text-emerald-950">{c.adminShippingFee}
            <input type="number" min="0" step="0.01" value={shippingFeeInput} onChange={(event) => setShippingFeeInput(event.target.value)} required className="mt-1.5 w-full rounded-xl border border-emerald-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-600" />
            <span className="mt-1 block text-[10px] font-medium leading-4 text-slate-500">{c.adminShippingFeeHelp}</span>
          </label>
          <button type="submit" className="rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-900">{c.saveShippingFee}</button>
          {error && <p role="alert" className="sm:col-span-2 rounded-lg bg-rose-50 p-2 text-xs font-semibold text-rose-700">{error}</p>}
        </form>}
      </section>}

      <div className="space-y-5 p-5 sm:p-6">
        {(error || loadError) && !hasUserRole(user, 'farmer') && <p role="alert" className="rounded-xl border border-rose-100 bg-rose-50 p-3 text-xs font-semibold text-rose-700">{error || loadError}</p>}
        {channelView === 'auction' ? <section>
          <SectionTitle eyebrow="CHANNEL A" title={c.liveBoard} subtitle={c.auctionGate} />
          {auctionLots.length ? <div className="grid gap-4 lg:grid-cols-2">{auctionLots.map((lot) => {
            const highest = bestBidAmount(lot);
            const highestBid = [...(lot.auction?.bids || [])].sort((a, b) => b.amount - a.amount || Date.parse(a.createdAt) - Date.parse(b.createdAt))[0];
            const lotMode = lot.fulfillmentMode || 'platform-managed';
            const highestPayout = calculatePayout(highest * lot.weightKg, lotMode);
            const minimum = highest + (lot.auction?.minimumIncrement || 0);
            const isOwn = user?.id === lot.farmerId;
            const seconds = Math.max(0, Math.ceil((Date.parse(lot.auction?.endsAt || '') - now) / 1000));
            const canAccept = Boolean(lot.auction?.bids.length) && (lot.auction?.reservePrice === undefined || highest >= lot.auction.reservePrice);
            const draftBid = Number(bidDrafts[lot.id]);
            const draftPayout = calculatePayout(draftBid * lot.weightKg, lotMode);
            const draftBuyerTotal = draftBid * lot.weightKg + draftPayout.serviceChargeDeducted + data.standardShippingFee;
            const highestBuyerTotal = highest * lot.weightKg + highestPayout.serviceChargeDeducted + data.standardShippingFee;
            const revealedContact = highestBid && revealedBuyerContacts[lot.id]?.bidderId === highestBid.bidderId
              ? revealedBuyerContacts[lot.id].contact
              : undefined;
            return <Card key={lot.id} className="p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><div className="flex flex-wrap items-center gap-2"><h3 className="text-lg font-extrabold text-slate-900">{lot.crop}</h3><SmallTag tone={gradeTone[lot.grade]}>{lot.grade === 'Ungraded' ? c.ungraded : `Grade ${lot.grade}`}</SmallTag></div><p className="mt-1 text-xs text-slate-500">{categoryLabel(lot.category, lang)} · {lot.weightKg.toLocaleString()} kg · {lot.farmLocation}</p><p className="mt-1 text-[11px] text-slate-400">{c.seller}: {lot.farmerName}</p></div>
                <div className="flex flex-col items-end gap-2"><SmallTag tone={lotMode === 'self-delivery' ? 'green' : 'amber'}>{lotMode === 'self-delivery' ? c.selfFeeBadge : c.platformFeeBadge}</SmallTag><AuthenticationBadge lot={lot} lang={lang} /></div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3">
                <div><p className="text-[10px] font-bold text-slate-500">{c.currentBid}</p><p className="mt-1 text-xl font-black text-emerald-800">{money(highest, lang)}<span className="text-xs font-semibold">/kg</span></p></div>
                <div><p className="text-[10px] font-bold text-slate-500">{c.closes}</p><p className={`mt-1 inline-flex items-center gap-1 text-sm font-extrabold ${seconds < 60 ? 'text-rose-700' : 'text-slate-800'}`}><Clock3 size={14} />{lot.status === 'sold' ? c.sold : formatCountdown(seconds, lang)}</p></div>
                <p className="text-[11px] text-slate-500">{c.base}: {money(lot.auction?.startingBid || 0, lang)}/kg</p>
                <p className="text-right text-[11px] font-bold text-slate-500">{lot.auction?.bids.length || 0} {c.bidCount}</p>
                <div className="col-span-2 grid grid-cols-2 gap-2 border-t border-slate-200 pt-2 text-[10px] sm:grid-cols-5">
                  <p><span className="block text-slate-500">{c.grossSaleValue}</span><strong>{money(highest * lot.weightKg, lang)}</strong></p>
                  <p><span className="block text-slate-500">{c.buyerServiceCharge}</span><strong>{money(highestPayout.serviceChargeDeducted, lang)}</strong></p>
                  <p><span className="block text-slate-500">{c.shippingFee}</span><strong>{money(data.standardShippingFee, lang)}</strong></p>
                  <p><span className="block text-slate-500">{c.buyerPayable}</span><strong className="text-emerald-800">{money(highestBuyerTotal, lang)}</strong></p>
                  <p><span className="block text-slate-500">{c.currentNetPayout}</span><strong className="text-emerald-800">{money(highestPayout.netFarmerPayout, lang)}</strong></p>
                </div>
              </div>
              {highestBid && <div className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div><p className="text-[10px] font-extrabold uppercase tracking-wide text-emerald-800">{c.highestBidder}</p><p className="mt-1 text-xs font-bold text-slate-800">{highestBid.bidderName}{highestBid.bidderLocation ? ` · ${highestBid.bidderLocation}` : ''}</p></div>
                  {isOwn && <button type="button" onClick={() => revealBuyerContact(lot.id, highestBid.bidderId)} className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-2.5 py-2 text-[10px] font-extrabold text-emerald-800 hover:bg-emerald-50"><Phone size={13} />{c.buyerContactInfo}</button>}
                </div>
                {isOwn && revealedContact !== undefined && <p className="mt-2 break-all rounded-lg bg-white px-2.5 py-2 text-xs font-semibold text-slate-700">{revealedContact || c.buyerContactUnavailable}</p>}
              </div>}
              <details className="mt-3 rounded-xl border border-slate-100 px-3 py-2">
                <summary className="cursor-pointer text-xs font-bold text-slate-700">{c.bidHistory}</summary>
                {lot.auction?.bids.length ? <ol className="mt-2 space-y-2">{[...lot.auction.bids].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).map((bid) => {
                  const payout = calculatePayout(bid.amount * lot.weightKg, lotMode);
                  return <li key={bid.id} className="flex flex-wrap justify-between gap-2 text-xs"><span className="text-slate-600">{bid.bidderName} · {new Date(bid.createdAt).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-BD')}</span><strong>{money(bid.amount, lang)}/kg</strong><span className="w-full text-[10px] text-slate-500">{c.grossSaleValue}: {money(bid.amount * lot.weightKg, lang)} · {c.serviceCharge}: {money(payout.serviceChargeDeducted, lang)} · {c.netPayout}: {money(payout.netFarmerPayout, lang)}</span></li>;
                })}</ol> : <p className="mt-2 text-xs text-slate-500">{c.noBids}</p>}
              </details>
              {lot.status === 'active' && !isOwn && (hasMarketAccess
                ? <form onSubmit={(event) => placeBid(event, lot)} className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <label className="min-w-0 flex-1 text-[10px] font-bold text-slate-500">{c.minBid}: {money(minimum, lang)}/kg<input name="bidAmount" type="number" min={minimum} step="0.01" value={bidDrafts[lot.id] || ''} onChange={(event) => setBidDrafts((old) => ({ ...old, [lot.id]: event.target.value }))} required className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-800" /></label><button type="submit" className="self-end rounded-lg bg-emerald-800 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-900">{c.placeBid}</button>
                </form>
                : <button type="button" onClick={requestMarketplaceAuth} className="mt-3 w-full rounded-lg border border-emerald-200 px-3 py-2.5 text-xs font-extrabold text-emerald-800">{c.loginToBid}</button>)}
              {hasMarketAccess && user && !isOwn && Number.isFinite(draftBid) && draftBid > 0 && <p className="mt-2 rounded-lg bg-emerald-50 p-2 text-[10px] leading-5 text-slate-600">{c.grossSaleValue}: {money(draftBid * lot.weightKg, lang)} · {c.buyerServiceCharge}: {money(draftPayout.serviceChargeDeducted, lang)} · {c.shippingFee}: {money(data.standardShippingFee, lang)} · {c.buyerPayable}: <strong className="text-emerald-800">{money(draftBuyerTotal, lang)}</strong></p>}
              {isOwn && lot.status === 'active' && <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => acceptHighestBid(lot)} disabled={!canAccept} className="rounded-lg bg-emerald-800 px-3 py-2 text-xs font-extrabold text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-40">{c.accept}</button>
                {lotMode === 'platform-managed' && <button type="button" onClick={() => switchLotToSelfDelivery(lot)} className="rounded-lg border border-emerald-200 px-3 py-2 text-xs font-extrabold text-emerald-800 hover:bg-emerald-50">{c.switchSelfDelivery}</button>}
                {lot.auction?.reservePrice !== undefined && !canAccept && <span className="self-center text-[10px] text-slate-500">{c.reserveError}</span>}
              </div>}
              {isOwn && lot.status === 'expired' && <div className="mt-3 rounded-xl border border-amber-100 bg-amber-50 p-3"><p className="text-xs font-semibold text-amber-900">{c.expired}</p><button type="button" onClick={() => moveToDirect(lot)} className="mt-2 rounded-lg bg-emerald-800 px-3 py-2 text-xs font-extrabold text-white hover:bg-emerald-900">{c.moveDirect}</button></div>}
              {lot.status === 'sold' && <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs font-extrabold text-emerald-800">{c.sold} · {c.receipt} generated</p>}
            </Card>;
          })}</div> : buyerMode ? null : <EmptyState icon={<Timer size={28} />} title={c.liveBoard} description={c.noAuctions} />}
        </section> : channelView === 'direct' ? <section>
          <SectionTitle eyebrow="CHANNEL B" title={c.storefront} subtitle={c.directChannel} />
          <Card className="mb-5 overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between"><div><h3 className="font-extrabold text-slate-900">{c.marketBoard}</h3><p className="mt-1 text-xs text-slate-500">{c.adjusted}</p></div><label className="text-xs font-bold text-slate-600">{c.referenceGrade}<select value={referenceGrade} onChange={(event) => setReferenceGrade(event.target.value as CropGrade)} className="ml-2 rounded-lg border border-slate-200 bg-white px-2 py-2"><option value="A">A</option><option value="B">B</option><option value="C">C</option></select></label></div>
            <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="bg-white text-[10px] uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">{c.crop}</th><th className="px-4 py-3">{c.category}</th><th className="px-4 py-3">{c.localPrice}</th><th className="px-4 py-3">{c.averagePrice}</th></tr></thead><tbody className="divide-y divide-slate-100">{marketReferences.map((reference) => <tr key={reference.crop}><td className="px-4 py-3 font-bold text-slate-800">{reference.crop}</td><td className="px-4 py-3 text-xs text-slate-500">{categoryLabel(reference.category, lang)}</td><td className="px-4 py-3">{money(reference.local * gradePriceMultiplier(referenceGrade), lang)}/kg</td><td className="px-4 py-3 font-extrabold text-emerald-800">{money(reference.average * gradePriceMultiplier(referenceGrade), lang)}/kg</td></tr>)}</tbody></table></div>
          </Card>
          {directLots.length ? <div className="grid gap-4 lg:grid-cols-2">{directLots.map((lot) => {
            const purchaseQuantity = Number(purchaseQuantities[lot.id]);
            const hasValidPurchaseQuantity = Number.isFinite(purchaseQuantity) && purchaseQuantity > 0 && purchaseQuantity <= (lot.direct?.remainingKg || 0);
            const buyerProductAmount = hasValidPurchaseQuantity ? purchaseQuantity * (lot.direct?.pricePerKg || 0) : 0;
            const buyerPayout = calculatePayout(buyerProductAmount, lot.fulfillmentMode || 'platform-managed');
            const buyerPayableTotal = buyerProductAmount + buyerPayout.serviceChargeDeducted + data.standardShippingFee;
            return <Card key={lot.id} className="p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex flex-wrap items-center gap-2"><h3 className="text-lg font-extrabold text-slate-900">{lot.crop}</h3><SmallTag tone={gradeTone[lot.grade]}>{lot.grade === 'Ungraded' ? c.ungraded : `Grade ${lot.grade}`}</SmallTag></div><p className="mt-1 text-xs text-slate-500">{categoryLabel(lot.category, lang)} · {lot.farmLocation}</p></div><div className="flex flex-col items-end gap-2"><SmallTag tone={lot.fulfillmentMode === 'self-delivery' ? 'green' : 'amber'}>{lot.fulfillmentMode === 'self-delivery' ? c.selfFeeBadge : c.platformFeeBadge}</SmallTag>{lot.authentication && <AuthenticationBadge lot={lot} lang={lang} />}</div></div>
            <div className="mt-4 rounded-xl bg-emerald-50 p-3">
              <div className="flex items-end justify-between"><div><p className="text-[10px] font-bold text-emerald-800">{c.directPrice}</p><p className="mt-1 text-2xl font-black text-emerald-900">{money(lot.direct?.pricePerKg || 0, lang)}<span className="text-xs">/kg</span></p></div><div className="text-right"><p className="text-xs font-bold text-slate-600">{c.remaining}</p><p className="mt-1 font-extrabold text-slate-900">{lot.direct?.remainingKg.toLocaleString()} kg</p></div></div>
              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-emerald-100 pt-2 text-[10px]"><p><span className="block text-slate-500">{c.grossSaleValue}</span><strong>{money((lot.direct?.remainingKg || 0) * (lot.direct?.pricePerKg || 0), lang)}</strong></p><p><span className="block text-slate-500">{c.serviceCharge}</span><strong>{money(calculatePayout((lot.direct?.remainingKg || 0) * (lot.direct?.pricePerKg || 0), lot.fulfillmentMode || 'platform-managed').serviceChargeDeducted, lang)}</strong></p><p><span className="block text-slate-500">{c.netPayout}</span><strong className="text-emerald-800">{money(calculatePayout((lot.direct?.remainingKg || 0) * (lot.direct?.pricePerKg || 0), lot.fulfillmentMode || 'platform-managed').netFarmerPayout, lang)}</strong></p></div>
            </div>
            <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-slate-500"><span>{c.seller}: {lot.farmerName}</span><span className="inline-flex items-center gap-1"><MapPin size={12} />{lot.farmLocation}</span><span className="inline-flex items-center gap-1"><Truck size={12} />{lot.direct?.fulfillment === 'Farmer Personal Self-Delivery' ? c.selfFeeBadge : lot.direct?.fulfillment === 'Farm-Gate Pickup' ? c.pickup : c.hubDrop}</span></div>
            {lot.status === 'available' && user?.id === lot.farmerId ? <div className="mt-4"><p className="text-xs font-bold text-slate-500">{c.ownLot}</p>{lot.fulfillmentMode !== 'self-delivery' && <button type="button" onClick={() => switchLotToSelfDelivery(lot)} className="mt-2 rounded-lg border border-emerald-200 px-3 py-2 text-xs font-extrabold text-emerald-800 hover:bg-emerald-50">{c.switchSelfDelivery}</button>}</div> : lot.status === 'available' ? <>
            {hasMarketAccess
              ? <form onSubmit={(event) => buyDirect(event, lot)} className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end">
                <label className="flex-1 text-[10px] font-bold text-slate-500">{c.buyQuantity}<input type="number" min="0.01" max={lot.direct?.remainingKg} step="0.01" value={purchaseQuantities[lot.id] || ''} onChange={(event) => setPurchaseQuantities((old) => ({ ...old, [lot.id]: event.target.value }))} required className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-800" /></label>
                <button type="submit" className="rounded-lg bg-emerald-800 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-900">{c.buyNow}</button>
              </form>
              : <button type="button" onClick={requestMarketplaceAuth} className="mt-4 w-full rounded-lg border border-emerald-200 px-3 py-2.5 text-xs font-extrabold text-emerald-800">{c.loginToBuy}</button>}
            {hasMarketAccess && hasValidPurchaseQuantity && <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-emerald-100 bg-emerald-50/60 p-3 text-[10px] sm:grid-cols-4">
              <p><span className="block text-slate-500">{c.grossSaleValue}</span><strong>{money(buyerProductAmount, lang)}</strong></p>
              <p><span className="block text-slate-500">{c.buyerServiceCharge}</span><strong>{money(buyerPayout.serviceChargeDeducted, lang)}</strong></p>
              <p><span className="block text-slate-500">{c.shippingFee} · {c.shippingPayer}</span><strong>{money(data.standardShippingFee, lang)}</strong></p>
              <p><span className="block text-slate-500">{c.buyerPayable}</span><strong className="text-emerald-800">{money(buyerPayableTotal, lang)}</strong></p>
            </div>}
            </> : <p className="mt-4 rounded-xl bg-slate-50 p-3 text-xs font-bold text-slate-500">{c.soldOut}</p>}
          </Card>;
          })}</div> : buyerMode ? null : <EmptyState icon={<PackageCheck size={28} />} title={c.storefront} description={c.noDirect} />}
        </section> : channelView === 'tracking' ? <section>
          <SectionTitle eyebrow="ORDERS & SHIPMENTS" title={c.trackingTitle} subtitle={c.trackingTab} />
          <div className="mb-4 grid gap-2 sm:grid-cols-2" role="tablist" aria-label={c.trackingTab}>
            <button id="market-tracking-auction-tab" type="button" role="tab" aria-controls="market-tracking-auction-panel" aria-selected={trackingChannel === 'auction'} onClick={() => setTrackingChannel('auction')} className={`rounded-xl px-4 py-3 text-xs font-extrabold transition ${trackingChannel === 'auction' ? 'bg-emerald-800 text-white' : 'border border-emerald-100 bg-white text-slate-600 hover:bg-emerald-50'}`}>{c.auctionTracking}</button>
            <button id="market-tracking-direct-tab" type="button" role="tab" aria-controls="market-tracking-direct-panel" aria-selected={trackingChannel === 'direct'} onClick={() => setTrackingChannel('direct')} className={`rounded-xl px-4 py-3 text-xs font-extrabold transition ${trackingChannel === 'direct' ? 'bg-emerald-800 text-white' : 'border border-emerald-100 bg-white text-slate-600 hover:bg-emerald-50'}`}>{c.directTracking}</button>
          </div>
          <div id={trackingChannel === 'auction' ? 'market-tracking-auction-panel' : 'market-tracking-direct-panel'} role="tabpanel" aria-labelledby={trackingChannel === 'auction' ? 'market-tracking-auction-tab' : 'market-tracking-direct-tab'}>
            {visibleTrackerOrders.length ? <div className="space-y-4">{visibleTrackerOrders.map(renderTracker)}</div> : <EmptyState icon={<Truck size={28} />} title={trackingChannel === 'auction' ? c.auctionTracking : c.directTracking} description={c.noTrackers} />}
          </div>
        </section> : channelView === 'transactions' ? <section>
          <SectionTitle eyebrow="COMPLETED ORDERS" title={c.transactionHistory} subtitle={c.transactionHistoryHelp} />
          <div className="mb-4 grid gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-xs font-bold text-slate-600">{c.filterChannel}
              <select value={transactionChannelFilter} onChange={(event) => setTransactionChannelFilter(event.target.value as 'all' | SaleChannel)} className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                <option value="all">{c.allChannels}</option><option value="auction">{c.auction}</option><option value="direct">{c.direct}</option>
              </select>
            </label>
            <label className="text-xs font-bold text-slate-600">{c.filterStatus}
              <select value={transactionStatusFilter} onChange={(event) => setTransactionStatusFilter(event.target.value as 'all' | 'not-integrated')} className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                <option value="all">{c.allStatuses}</option><option value="not-integrated">{c.paymentNotRecorded}</option>
              </select>
            </label>
            <label className="text-xs font-bold text-slate-600">{c.filterFrom}<input type="date" value={transactionFrom} onChange={(event) => setTransactionFrom(event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5" /></label>
            <label className="text-xs font-bold text-slate-600">{c.filterTo}<input type="date" value={transactionTo} onChange={(event) => setTransactionTo(event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5" /></label>
          </div>
          {filteredTransactions.length ? <div className="space-y-3">{filteredTransactions.map((transaction) => <Card key={transaction.id} className="p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><h3 className="text-base font-extrabold text-slate-900">{transaction.crop}</h3><p className="mt-1 text-xs text-slate-500">{transaction.channel === 'auction' ? c.auction : c.direct} · {formatDateTime(transaction.completedAt, lang)}</p></div>
              <button type="button" onClick={() => setSelectedTransaction(transaction)} className="rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs font-extrabold text-emerald-800 hover:bg-emerald-50">{c.openReceipt}</button>
            </div>
            <div className="mt-4 grid gap-2 border-t border-slate-100 pt-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <p><strong>{c.transactionId}:</strong> {transaction.id}</p><p><strong>{c.orderId}:</strong> {transaction.orderId}</p>
              <p><strong>{c.buyerLabel}:</strong> {transaction.buyerName}</p><p><strong>{c.seller}:</strong> {transaction.sellerName}</p>
              <p>{c.grossSaleValue}: {money(transaction.productAmount, lang)}</p><p>{c.buyerServiceCharge}: {money(transaction.platformServiceCharge, lang)}</p>
              <p>{c.shippingFee} ({c.shippingPayer}): {money(transaction.shippingFee, lang)}</p><p><strong>{c.buyerPayable}: {money(transaction.totalPayable, lang)}</strong></p>
              <p><strong>{c.paymentMethod}:</strong> {c.paymentNotRecorded}</p><p><strong>{c.paymentStatus}:</strong> {c.paymentNotRecorded}</p>
            </div>
          </Card>)}</div> : <EmptyState icon={<PackageCheck size={28} />} title={c.transactionHistory} description={c.noTransactions} />}
        </section> : null}

        {hasUserRole(user, 'farmer') && <section>
          <SectionTitle eyebrow="FARMER DASHBOARD" title={c.dashboard} />
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <Card className="p-4"><p className="text-xs font-bold text-slate-500">{c.activeAuctions}</p><p className="mt-2 text-2xl font-black text-slate-900">{myActiveAuctionCount}</p></Card>
            <Card className="p-4"><p className="text-xs font-bold text-slate-500">{c.directStock}</p><p className="mt-2 text-2xl font-black text-slate-900">{myDirectStock.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-BD')} kg</p></Card>
            <Card className="p-4"><p className="text-xs font-bold text-slate-500">{c.totalGrossSales}</p><p className="mt-2 text-2xl font-black text-slate-900">{money(ledgerGrossSales, lang)}</p></Card>
            <Card className="p-4"><p className="text-xs font-bold text-slate-500">{c.feeSaved}</p><p className="mt-2 text-2xl font-black text-emerald-800">{money(ledgerFeesSaved, lang)}</p></Card>
            <Card className="p-4"><p className="text-xs font-bold text-slate-500">{c.feePaid}</p><p className="mt-2 text-2xl font-black text-rose-700">{money(ledgerFeesPaid, lang)}</p></Card>
            <Card className="p-4"><p className="text-xs font-bold text-slate-500">{c.netEarnings}</p><p className="mt-2 text-2xl font-black text-emerald-800">{money(ledgerNetEarnings, lang)}</p></Card>
          </div>
          <div className="mt-4 space-y-2">{ownLots.length ? ownLots.map((lot) => <div key={lot.id} className="flex flex-col gap-2 rounded-xl border border-slate-100 bg-white p-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-extrabold text-slate-800">{lot.crop} · {lot.channel === 'auction' ? c.auction : c.direct}</p><p className="mt-1 text-[11px] text-slate-500">{lot.weightKg} kg · {lot.status === 'active' ? c.active : lot.status === 'sold' ? c.sold : lot.status === 'sold-out' ? c.soldOut : lot.status === 'expired' ? c.expired : c.available}</p></div><p className="text-xs font-bold text-emerald-800">{lot.channel === 'auction' ? `${c.currentBid}: ${money(bestBidAmount(lot), lang)}/kg` : `${c.remaining}: ${lot.direct?.remainingKg || 0} kg`}</p></div>) : <p className="rounded-xl border border-dashed border-slate-200 p-4 text-sm text-slate-500">{c.noAuctions}</p>}</div>
        </section>}

        {user && !buyerMode && <section>
          <SectionTitle title={c.receipt} />
          {myOrders.length ? <div className="space-y-2">{myOrders.map((order) => {
            const payout = getOrderPayout(order);
            const mode = order.fulfillmentMode || 'legacy';
            return <details key={order.id} className="rounded-xl border border-slate-100 bg-white p-3">
              <summary className="cursor-pointer list-none"><div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"><span className="font-extrabold text-slate-800">{order.channel === 'auction' ? c.receipt : c.orderReceipt} · {order.id}</span><div className="flex flex-wrap items-center gap-2"><SmallTag tone={mode === 'self-delivery' ? 'green' : mode === 'platform-managed' ? 'amber' : 'slate'}>{mode === 'self-delivery' ? c.selfFeeBadge : mode === 'platform-managed' ? c.platformFeeBadge : c.legacyFeeBadge}</SmallTag><span className="text-xs font-bold text-emerald-800">{money(order.total, lang)}</span></div></div></summary>
              <div className="mt-3 grid gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600 sm:grid-cols-2"><p>{c.seller}: {order.sellerName}</p><p>{c.buyerLabel}: {order.buyerName}</p><p>{order.quantityKg} kg × {money(order.unitPrice, lang)}/kg</p><p>{c.fulfillment}: {order.fulfillment === 'Farmer Personal Self-Delivery' ? c.selfFeeBadge : order.fulfillment === 'Farm-Gate Pickup' ? c.pickup : c.hubDrop}</p><p>{c.date}: {new Date(order.createdAt).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-BD')}</p><p><strong>{c.grossSaleValue}: {money(order.total, lang)}</strong></p><p>{c.serviceCharge} ({payout.serviceChargePercent}%): {money(payout.serviceChargeDeducted, lang)}</p><p>{c.shippingFee} ({c.shippingPayer}): {order.shippingFee === undefined ? c.notAvailable : money(order.shippingFee, lang)}</p><p><strong>{c.buyerPayable}: {order.buyerPayableTotal === undefined ? c.notAvailable : money(order.buyerPayableTotal, lang)}</strong></p><p><strong>{c.netPayout}: {money(payout.netFarmerPayout, lang)}</strong></p></div>
            </details>;
          })}</div> : <EmptyState icon={<PackageCheck size={25} />} title={c.receipt} description={c.noOrders} />}
        </section>}
        <p className="rounded-xl border border-amber-100 bg-amber-50/70 p-3 text-[11px] leading-5 text-amber-900">{c.localDemo}</p>
      </div>
    </Card>
    <Modal open={!!pendingDirectOrder && !!pendingLot} onClose={() => setPendingDirectOrder(null)} ariaLabelledBy="order-verification-title" size="max-w-xl" overlayClassName="bg-slate-950/60">
      {pendingDirectOrder && pendingLot && <>
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 p-5 sm:p-7">
          <div><p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-emerald-700">{pendingDirectOrder.step}/2</p><h2 id="order-verification-title" className="mt-1 text-xl font-black text-slate-900">{c.orderVerification}</h2><p className="mt-1 text-sm text-slate-500">{pendingDirectOrder.step === 1 ? c.verificationStep1 : c.verificationStep2}</p></div>
          <button type="button" onClick={() => setPendingDirectOrder(null)} aria-label={c.cancel} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">{c.cancel}</button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-7">
        <div className="grid gap-3 rounded-2xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
          <p><span className="block text-[10px] font-bold text-slate-500">{c.crop}</span><strong>{pendingLot.crop}</strong></p>
          <p><span className="block text-[10px] font-bold text-slate-500">{c.grade}</span><strong>{pendingLot.grade === 'Ungraded' ? c.ungraded : `Grade ${pendingLot.grade}`}</strong></p>
          <p><span className="block text-[10px] font-bold text-slate-500">{c.quantity}</span><strong>{pendingDirectOrder.quantityKg} kg</strong></p>
          <p><span className="block text-[10px] font-bold text-slate-500">{c.lockedPrice}</span><strong>{money(pendingDirectOrder.unitPrice, lang)}/kg</strong></p>
          <p><span className="block text-[10px] font-bold text-slate-500">{c.grossSaleValue}</span><strong className="text-emerald-800">{money(pendingDirectOrder.total, lang)}</strong></p>
          <p><span className="block text-[10px] font-bold text-slate-500">{c.fulfillmentMode}</span><strong>{pendingDirectOrder.fulfillmentMode === 'self-delivery' ? c.selfFeeBadge : c.platformFeeBadge}</strong></p>
          <p><span className="block text-[10px] font-bold text-slate-500">{c.fulfillment}</span><strong>{pendingDirectOrder.fulfillment === 'Farmer Personal Self-Delivery' ? c.selfFeeBadge : pendingDirectOrder.fulfillment === 'Farm-Gate Pickup' ? c.pickup : c.hubDrop}</strong></p>
          <p><span className="block text-[10px] font-bold text-slate-500">{c.buyerServiceCharge}</span><strong>{money(pendingPayout?.serviceChargeDeducted || 0, lang)}</strong></p>
          <p><span className="block text-[10px] font-bold text-slate-500">{c.shippingFee} · {c.shippingPayer}</span><strong>{money(pendingDirectOrder.shippingFee, lang)}</strong></p>
          <p className="sm:col-span-2"><span className="block text-[10px] font-bold text-slate-500">{c.buyerPayable}</span><strong className="text-lg text-emerald-800">{money(pendingBuyerTotal, lang)}</strong></p>
          <p><span className="block text-[10px] font-bold text-slate-500">{c.netPayout}</span><strong className="text-emerald-800">{money(pendingPayout?.netFarmerPayout || 0, lang)}</strong></p>
        </div>
        <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-center">
          <p className="text-xs font-bold text-emerald-900">{c.orderPin}</p>
          <p aria-label={c.orderPin} className="mt-1 font-mono text-3xl font-black tracking-[.35em] text-emerald-800">{pendingDirectOrder.pin}</p>
          <p className="mt-1 text-[10px] text-emerald-800">{c.pinInstruction}</p>
        </div>
        {error && <p role="alert" className="mt-4 rounded-xl border border-rose-100 bg-rose-50 p-3 text-xs font-semibold text-rose-700">{error}</p>}
        {pendingDirectOrder.step !== 1 && <>
          <label className="mt-1 flex cursor-pointer items-start gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={termsConfirmed} onChange={(event) => setTermsConfirmed(event.target.checked)} className="mt-0.5 h-4 w-4 accent-emerald-700" />{c.orderTermsConfirm}</label>
          <label className="mt-4 block text-xs font-bold text-slate-600">{c.orderPin}
            <span className="mt-1.5 flex items-center gap-2">
              <input value={enteredPin} onChange={(event) => setEnteredPin(event.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" autoComplete="one-time-code" maxLength={4} aria-label={c.orderPin} className="w-full rounded-xl border border-slate-200 px-3 py-3 font-mono text-lg tracking-[.3em] outline-none focus:border-emerald-500" />
              {pinMatches && <SmallTag tone="green"><Check size={12} />{c.verified}</SmallTag>}
            </span>
          </label>
          {enteredPin.length === 4 && !pinMatches && <p role="alert" className="mt-2 text-xs font-semibold text-rose-700">{c.pinMismatch}</p>}
        </>}
        </div>
        <div className="shrink-0 border-t border-slate-100 p-5 sm:p-7">
          {pendingDirectOrder.step === 1 ? <button type="button" onClick={() => setPendingDirectOrder((current) => current ? { ...current, step: 2 } : current)} className="w-full rounded-xl bg-emerald-800 px-4 py-3 text-sm font-extrabold text-white hover:bg-emerald-900">{c.continueVerification}</button> : <button type="button" onClick={confirmDirectOrder} disabled={!termsConfirmed || !pinMatches} className="w-full rounded-xl bg-emerald-800 px-4 py-3 text-sm font-extrabold text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-40">{c.confirmPlaceOrder}</button>}
        </div>
      </>}
    </Modal>
    <Modal open={!!selectedTransaction} onClose={() => setSelectedTransaction(null)} ariaLabelledBy="market-receipt-title" size="max-w-2xl" overlayClassName="bg-slate-950/60">
      {selectedTransaction && <>
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 p-5 sm:p-7">
          <div><h2 id="market-receipt-title" className="text-xl font-black text-slate-900">{c.receiptTitle}</h2><p className="mt-1 text-sm text-slate-500">{selectedTransaction.crop} · {selectedTransaction.channel === 'auction' ? c.auction : c.direct}</p></div>
          <button type="button" onClick={() => setSelectedTransaction(null)} aria-label={c.cancel} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">{c.cancel}</button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-7">
          <div className="market-receipt-print rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
            <h3 className="text-lg font-black text-emerald-950">{c.receiptTitle}</h3>
            <p className="mt-1 text-xs text-slate-500">{selectedTransaction.channel === 'auction' ? c.auction : c.direct} · {formatDateTime(selectedTransaction.completedAt, lang)}</p>
            <div className="mt-5 grid gap-2 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
              <p><strong>{c.transactionId}:</strong> {selectedTransaction.id}</p><p><strong>{c.orderId}:</strong> {selectedTransaction.orderId}</p>
              <p><strong>{c.crop}:</strong> {selectedTransaction.crop}</p><p><strong>{c.buyerLabel}:</strong> {selectedTransaction.buyerName}</p>
              <p><strong>{c.seller}:</strong> {selectedTransaction.sellerName}</p><p><strong>{c.transactionDate}:</strong> {formatDateTime(selectedTransaction.completedAt, lang)}</p>
            </div>
            <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
              <div className="flex justify-between gap-4 border-b border-slate-100 p-3 text-xs"><span>{c.grossSaleValue}</span><strong>{money(selectedTransaction.productAmount, lang)}</strong></div>
              <div className="flex justify-between gap-4 border-b border-slate-100 p-3 text-xs"><span>{c.buyerServiceCharge}</span><strong>{money(selectedTransaction.platformServiceCharge, lang)}</strong></div>
              <div className="flex justify-between gap-4 border-b border-slate-100 p-3 text-xs"><span>{c.shippingFee} ({c.shippingPayer})</span><strong>{money(selectedTransaction.shippingFee, lang)}</strong></div>
              <div className="flex justify-between gap-4 bg-emerald-50 p-3 text-sm font-black text-emerald-950"><span>{c.buyerPayable}</span><strong>{money(selectedTransaction.totalPayable, lang)}</strong></div>
            </div>
            <div className="mt-4 grid gap-2 text-xs sm:grid-cols-2">
              <p><strong>{c.paymentMethod}:</strong> {c.paymentNotRecorded}</p><p><strong>{c.paymentStatus}:</strong> {c.paymentNotRecorded}</p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-5 text-slate-500">{c.receiptInstructions}</p>
        </div>
        <div className="shrink-0 border-t border-slate-100 p-5 sm:p-7">
          <button type="button" onClick={printTransactionReceipt} className="w-full rounded-xl bg-emerald-800 px-4 py-3 text-sm font-extrabold text-white hover:bg-emerald-900">{c.printSavePdf}</button>
        </div>
      </>}
    </Modal>
  </div>;
}

function AuthenticationBadge({ lot, lang }: { lot: CropSaleLot; lang: Language }) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  if (!lot.authentication) return null;
  const c = copy[lang];
  return <>
    <button type="button" onClick={() => setDetailsOpen(true)} className="flex cursor-pointer items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1.5 text-[10px] font-extrabold text-emerald-800 ring-1 ring-inset ring-emerald-100"><ShieldCheck size={13} />{c.verifiedBadge}</button>
    <Modal open={detailsOpen} onClose={() => setDetailsOpen(false)} ariaLabel={c.verifiedBadge} size="max-w-lg">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 p-5"><div><SmallTag tone="green"><ShieldCheck size={12}/>{c.verifiedBadge}</SmallTag><h3 className="mt-2 text-lg font-extrabold text-slate-900">{lot.crop}</h3></div><button type="button" onClick={() => setDetailsOpen(false)} aria-label={c.cancel} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">{c.cancel}</button></div>
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain p-5 text-xs">
        <p><strong>{c.token}:</strong> {lot.authentication.token}</p>
        <p><strong>{c.authLocation}:</strong> {lot.farmLocation}</p>
        <p><strong>{c.harvest}:</strong> {lot.authentication.harvestDate}</p>
        <p><strong>{c.seed}:</strong> {lot.authentication.seedVariety}</p>
        <p><strong>{c.grade}:</strong> {lot.grade === 'Ungraded' ? c.ungraded : `Grade ${lot.grade}`}</p>
        {lot.authentication.batchId && <p><strong>{c.batchLabel}:</strong> {lot.authentication.batchId}</p>}
        {lot.authentication.samplePhoto && <img src={lot.authentication.samplePhoto} alt="Authenticated crop sample" className="h-48 w-full rounded-lg object-cover" />}
      </div>
    </Modal>
  </>;
}

function formatCountdown(seconds: number, lang: Language): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remaining = seconds % 60;
  const number = (value: number) => value.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-BD', { minimumIntegerDigits: 2 });
  return hours ? `${number(hours)}:${number(minutes)}:${number(remaining)}` : `${number(minutes)}:${number(remaining)}`;
}

function generateOrderPin(): string {
  const value = new Uint32Array(1);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(value);
  else value[0] = Math.floor(Math.random() * 0x1_0000_0000);
  return String(value[0] % 10_000).padStart(4, '0');
}

function formatDateTime(value: string, lang: Language): string {
  return new Date(value).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-BD');
}

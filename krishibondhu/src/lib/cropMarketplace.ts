import { cropCategories, type CropCategory } from './quality';

export type CropGrade = 'A' | 'B' | 'C' | 'Ungraded';
export type SaleChannel = 'auction' | 'direct';
export type LotStatus = 'active' | 'sold' | 'expired' | 'available' | 'sold-out';
export type FulfillmentMode = 'self-delivery' | 'platform-managed';
export type OrderFulfillmentMode = FulfillmentMode | 'legacy';
export type FulfillmentMethod = 'Farmer Personal Self-Delivery' | 'Farm-Gate Pickup' | 'Local Collection Hub Drop-off';
export type PayoutBreakdown = { serviceChargePercent: 0 | 5; serviceChargeDeducted: number; netFarmerPayout: number };

export type CropAuthentication = {
  token: string;
  method: 'grading-batch' | 'sample-photo';
  batchId?: string;
  seedVariety: string;
  harvestDate: string;
  verifiedAt: string;
  samplePhoto?: string;
};

export type CropBid = {
  id: string;
  bidderId: string;
  bidderName: string;
  bidderLocation?: string;
  amount: number;
  createdAt: string;
};

export type AuctionConfig = {
  fulfillmentMode?: FulfillmentMode;
  startingBid: number;
  minimumIncrement: number;
  reservePrice?: number;
  durationMs: number;
  endsAt: string;
  bids: CropBid[];
};

export type DirectSaleConfig = {
  fulfillmentMode?: FulfillmentMode;
  pricePerKg: number;
  remainingKg: number;
  fulfillment: FulfillmentMethod;
};

export type CropSaleLot = {
  id: string;
  farmerId: string;
  farmerName: string;
  crop: string;
  category: CropCategory;
  weightKg: number;
  harvestDate: string;
  farmLocation: string;
  grade: CropGrade;
  sourceBatchId?: string;
  channel: SaleChannel;
  fulfillmentMode?: FulfillmentMode;
  status: LotStatus;
  authentication?: CropAuthentication;
  auction?: AuctionConfig;
  direct?: DirectSaleConfig;
  createdAt: string;
};

export type MarketOrder = {
  id: string;
  lotId: string;
  channel: SaleChannel;
  sellerId: string;
  sellerName: string;
  buyerId: string;
  buyerName: string;
  quantityKg: number;
  unitPrice: number;
  total: number;
  fulfillment: FulfillmentMethod;
  fulfillmentMode?: OrderFulfillmentMode;
  serviceChargePercent?: 0 | 5;
  serviceChargeDeducted?: number;
  netFarmerPayout?: number;
  shippingFee?: number;
  buyerPayableTotal?: number;
  buyerLocation?: string;
  tracker?: FulfillmentTracker;
  createdAt: string;
};

export type MarketplaceTransaction = {
  id: string;
  orderId: string;
  lotId: string;
  channel: SaleChannel;
  crop: string;
  sellerId: string;
  sellerName: string;
  buyerId: string;
  buyerName: string;
  productAmount: number;
  platformServiceCharge: number;
  shippingFee: number;
  totalPayable: number;
  paymentMethod: 'not-recorded';
  paymentStatus: 'not-integrated';
  completedAt: string;
};

export type TrackerActivityType = 'confirmed' | 'stage-advanced' | 'simulation-started' | 'simulation-stopped' | 'delivered' | 'fulfillment-changed';

export type TrackerActivity = {
  id: string;
  type: TrackerActivityType;
  stage: number;
  createdAt: string;
};

export type FulfillmentTracker = {
  id: string;
  currentStage: number;
  progressPercent: number;
  routeProgressPercent: number;
  etaSeconds: number;
  milestoneTimestamps: (string | null)[];
  activity: TrackerActivity[];
  simulateLive: boolean;
  vehicleId: string;
  driverId: string;
  updatedAt: string;
};

export type CropMarketplaceData = {
  lots: CropSaleLot[];
  orders: MarketOrder[];
  transactions: MarketplaceTransaction[];
  standardShippingFee: number;
};

export const marketReferences: { crop: string; category: CropCategory; local: number; average: number }[] = [
  { crop: 'Potato', category: 'Root Vegetables', local: 22, average: 28 },
  { crop: 'Onion', category: 'Root Vegetables', local: 40, average: 48 },
  { crop: 'Rice', category: 'Grains / Pulses', local: 63, average: 77 },
  { crop: 'Green chilli', category: 'Perishables / Leafy Greens', local: 85, average: 113 },
  { crop: 'Spinach', category: 'Perishables / Leafy Greens', local: 35, average: 43 },
  { crop: 'Mango', category: 'Fruits', local: 90, average: 110 },
  { crop: 'Banana', category: 'Fruits', local: 32, average: 39 },
];

const STORAGE_KEY = 'krishibondhu.crop-marketplace.v1';
export const DEFAULT_STANDARD_SHIPPING_FEE = 150;
const EMPTY_DATA: CropMarketplaceData = {
  lots: [],
  orders: [],
  transactions: [],
  standardShippingFee: DEFAULT_STANDARD_SHIPPING_FEE,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function isAuthentication(value: unknown): value is CropAuthentication {
  return isRecord(value) &&
    typeof value.token === 'string' &&
    (value.method === 'grading-batch' || value.method === 'sample-photo') &&
    typeof value.seedVariety === 'string' &&
    typeof value.harvestDate === 'string' &&
    typeof value.verifiedAt === 'string' &&
    (value.batchId === undefined || typeof value.batchId === 'string') &&
    (value.samplePhoto === undefined || typeof value.samplePhoto === 'string');
}

function isFulfillmentMode(value: unknown): value is FulfillmentMode {
  return value === 'self-delivery' || value === 'platform-managed';
}

function isBid(value: unknown): value is CropBid {
  return isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.bidderId === 'string' &&
    typeof value.bidderName === 'string' &&
    (value.bidderLocation === undefined || typeof value.bidderLocation === 'string') &&
    typeof value.amount === 'number' &&
    Number.isFinite(value.amount) &&
    value.amount > 0 &&
    typeof value.createdAt === 'string';
}

function isTrackerActivity(value: unknown): value is TrackerActivity {
  return isRecord(value) &&
    typeof value.id === 'string' &&
    ['confirmed', 'stage-advanced', 'simulation-started', 'simulation-stopped', 'delivered', 'fulfillment-changed'].includes(String(value.type)) &&
    typeof value.stage === 'number' &&
    Number.isInteger(value.stage) &&
    value.stage >= 0 &&
    typeof value.createdAt === 'string' &&
    Number.isFinite(Date.parse(value.createdAt));
}

function isTracker(value: unknown): value is FulfillmentTracker {
  return isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.currentStage === 'number' &&
    Number.isInteger(value.currentStage) &&
    value.currentStage >= 0 &&
    typeof value.progressPercent === 'number' &&
    Number.isFinite(value.progressPercent) &&
    value.progressPercent >= 0 &&
    value.progressPercent <= 100 &&
    typeof value.routeProgressPercent === 'number' &&
    Number.isFinite(value.routeProgressPercent) &&
    value.routeProgressPercent >= 0 &&
    value.routeProgressPercent <= 100 &&
    typeof value.etaSeconds === 'number' &&
    Number.isInteger(value.etaSeconds) &&
    value.etaSeconds >= 0 &&
    Array.isArray(value.milestoneTimestamps) &&
    value.milestoneTimestamps.every((time) => time === null || (typeof time === 'string' && Number.isFinite(Date.parse(time)))) &&
    Array.isArray(value.activity) &&
    value.activity.every(isTrackerActivity) &&
    typeof value.simulateLive === 'boolean' &&
    typeof value.vehicleId === 'string' &&
    typeof value.driverId === 'string' &&
    typeof value.updatedAt === 'string' &&
    Number.isFinite(Date.parse(value.updatedAt));
}

function isLot(value: unknown): value is CropSaleLot {
  if (!isRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.farmerId !== 'string' ||
    typeof value.farmerName !== 'string' ||
    typeof value.crop !== 'string' ||
    !cropCategories.includes(value.category as CropCategory) ||
    typeof value.weightKg !== 'number' ||
    !Number.isFinite(value.weightKg) ||
    value.weightKg <= 0 ||
    typeof value.harvestDate !== 'string' ||
    !Number.isFinite(Date.parse(value.harvestDate)) ||
    typeof value.farmLocation !== 'string' ||
    !['A', 'B', 'C', 'Ungraded'].includes(String(value.grade)) ||
    (value.channel !== 'auction' && value.channel !== 'direct') ||
    !['active', 'sold', 'expired', 'available', 'sold-out'].includes(String(value.status)) ||
    typeof value.createdAt !== 'string' ||
    (value.sourceBatchId !== undefined && typeof value.sourceBatchId !== 'string') ||
    (value.fulfillmentMode !== undefined && !isFulfillmentMode(value.fulfillmentMode)) ||
    (value.authentication !== undefined && !isAuthentication(value.authentication))) return false;

  if (value.channel === 'auction') {
    const auction = value.auction;
    return isAuthentication(value.authentication) &&
      isRecord(auction) &&
      (auction.fulfillmentMode === undefined || isFulfillmentMode(auction.fulfillmentMode)) &&
      typeof auction.startingBid === 'number' &&
      Number.isFinite(auction.startingBid) &&
      auction.startingBid > 0 &&
      typeof auction.minimumIncrement === 'number' &&
      Number.isFinite(auction.minimumIncrement) &&
      auction.minimumIncrement > 0 &&
      typeof auction.durationMs === 'number' &&
      Number.isFinite(auction.durationMs) &&
      auction.durationMs > 0 &&
      typeof auction.endsAt === 'string' &&
      Number.isFinite(Date.parse(auction.endsAt)) &&
      Array.isArray(auction.bids) &&
      auction.bids.every(isBid) &&
      (value.status === 'active' || value.status === 'sold' || value.status === 'expired') &&
      (auction.reservePrice === undefined || (typeof auction.reservePrice === 'number' && Number.isFinite(auction.reservePrice) && auction.reservePrice >= auction.startingBid));
  }
  const direct = value.direct;
  return isRecord(direct) &&
    typeof direct.pricePerKg === 'number' &&
    Number.isFinite(direct.pricePerKg) &&
    direct.pricePerKg > 0 &&
    typeof direct.remainingKg === 'number' &&
    Number.isFinite(direct.remainingKg) &&
    direct.remainingKg >= 0 &&
    direct.remainingKg <= value.weightKg &&
    (direct.fulfillmentMode === undefined || isFulfillmentMode(direct.fulfillmentMode)) &&
    (value.status === 'available' || value.status === 'sold-out') &&
    (direct.fulfillment === 'Farmer Personal Self-Delivery' || direct.fulfillment === 'Farm-Gate Pickup' || direct.fulfillment === 'Local Collection Hub Drop-off');
}

function isOrder(value: unknown): value is MarketOrder {
  if (!isRecord(value)) return false;
  const stageCount = value.channel === 'auction' ? 5 : 4;
  const tracker = value.tracker;
  return (
    typeof value.id === 'string' &&
    typeof value.lotId === 'string' &&
    (value.channel === 'auction' || value.channel === 'direct') &&
    typeof value.sellerId === 'string' &&
    typeof value.sellerName === 'string' &&
    typeof value.buyerId === 'string' &&
    typeof value.buyerName === 'string' &&
    typeof value.quantityKg === 'number' &&
    Number.isFinite(value.quantityKg) &&
    value.quantityKg > 0 &&
    typeof value.unitPrice === 'number' &&
    Number.isFinite(value.unitPrice) &&
    value.unitPrice > 0 &&
    typeof value.total === 'number' &&
    Number.isFinite(value.total) &&
    value.total > 0 &&
    (value.fulfillment === 'Farmer Personal Self-Delivery' || value.fulfillment === 'Farm-Gate Pickup' || value.fulfillment === 'Local Collection Hub Drop-off') &&
    (value.fulfillmentMode === undefined || value.fulfillmentMode === 'legacy' || isFulfillmentMode(value.fulfillmentMode)) &&
    (value.serviceChargePercent === undefined || value.serviceChargePercent === 0 || value.serviceChargePercent === 5) &&
    (value.serviceChargeDeducted === undefined || (typeof value.serviceChargeDeducted === 'number' && Number.isFinite(value.serviceChargeDeducted) && value.serviceChargeDeducted >= 0)) &&
    (value.netFarmerPayout === undefined || (typeof value.netFarmerPayout === 'number' && Number.isFinite(value.netFarmerPayout) && value.netFarmerPayout >= 0)) &&
    (value.shippingFee === undefined || (typeof value.shippingFee === 'number' && Number.isFinite(value.shippingFee) && value.shippingFee >= 0)) &&
    (value.buyerPayableTotal === undefined || (typeof value.buyerPayableTotal === 'number' && Number.isFinite(value.buyerPayableTotal) && value.buyerPayableTotal >= 0)) &&
    (value.buyerLocation === undefined || typeof value.buyerLocation === 'string') &&
    (tracker === undefined || (
      isTracker(tracker) &&
      tracker.milestoneTimestamps.length === stageCount &&
      tracker.currentStage < stageCount &&
      tracker.activity.every((activity) => activity.stage < stageCount)
    )) &&
    typeof value.createdAt === 'string' &&
    Number.isFinite(Date.parse(value.createdAt))
  );
}

function isMarketplaceTransaction(value: unknown): value is MarketplaceTransaction {
  return isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.orderId === 'string' &&
    typeof value.lotId === 'string' &&
    (value.channel === 'auction' || value.channel === 'direct') &&
    typeof value.crop === 'string' &&
    typeof value.sellerId === 'string' &&
    typeof value.sellerName === 'string' &&
    typeof value.buyerId === 'string' &&
    typeof value.buyerName === 'string' &&
    typeof value.productAmount === 'number' &&
    Number.isFinite(value.productAmount) &&
    value.productAmount >= 0 &&
    typeof value.platformServiceCharge === 'number' &&
    Number.isFinite(value.platformServiceCharge) &&
    value.platformServiceCharge >= 0 &&
    typeof value.shippingFee === 'number' &&
    Number.isFinite(value.shippingFee) &&
    value.shippingFee >= 0 &&
    typeof value.totalPayable === 'number' &&
    Number.isFinite(value.totalPayable) &&
    Math.abs(value.totalPayable - value.productAmount - value.platformServiceCharge - value.shippingFee) < 0.01 &&
    value.paymentMethod === 'not-recorded' &&
    value.paymentStatus === 'not-integrated' &&
    typeof value.completedAt === 'string' &&
    Number.isFinite(Date.parse(value.completedAt));
}

export function calculatePayout(grossSaleValue: number, fulfillmentMode: FulfillmentMode): PayoutBreakdown {
  const serviceChargePercent = fulfillmentMode === 'platform-managed' ? 5 : 0;
  const serviceChargeDeducted = Math.round(grossSaleValue * serviceChargePercent) / 100;
  return {
    serviceChargePercent,
    serviceChargeDeducted,
    netFarmerPayout: grossSaleValue - serviceChargeDeducted,
  };
}

export function createTrackerActivity(type: TrackerActivityType, stage: number, createdAt = new Date().toISOString()): TrackerActivity {
  return { id: createMarketplaceId('TRK-EVT'), type, stage, createdAt };
}

export function createFulfillmentTracker(channel: SaleChannel, createdAt: string): FulfillmentTracker {
  const suffix = createMarketplaceId('TRK').slice(-8);
  const id = `TRK-${channel === 'auction' ? 'AUC' : 'MKT'}-${suffix}`;
  const stageCount = channel === 'auction' ? 5 : 4;
  const milestoneTimestamps: (string | null)[] = Array.from({ length: stageCount }, () => null);
  milestoneTimestamps[0] = createdAt;
  return {
    id,
    currentStage: 0,
    progressPercent: 0,
    routeProgressPercent: 0,
    etaSeconds: channel === 'auction' ? 30 * 60 : 15 * 60,
    milestoneTimestamps,
    activity: [createTrackerActivity('confirmed', 0, createdAt)],
    simulateLive: false,
    vehicleId: `VEH-${suffix.slice(0, 4)}`,
    driverId: `DRV-${suffix.slice(4)}`,
    updatedAt: createdAt,
  };
}

export function loadCropMarketplace(): CropMarketplaceData {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    throw new Error('Marketplace storage is unavailable in this browser.');
  }
  if (!raw) return EMPTY_DATA;

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error('Saved marketplace data could not be read. Clear the corrupted marketplace record and try again.');
  }
  const transactions = isRecord(value) && value.transactions === undefined ? [] : isRecord(value) ? value.transactions : undefined;
  const standardShippingFee = isRecord(value) && value.standardShippingFee === undefined
    ? DEFAULT_STANDARD_SHIPPING_FEE
    : isRecord(value) ? value.standardShippingFee : undefined;
  if (!isRecord(value) || !Array.isArray(value.lots) || !value.lots.every(isLot) ||
    !Array.isArray(value.orders) || !value.orders.every(isOrder) ||
    !Array.isArray(transactions) || !transactions.every(isMarketplaceTransaction) ||
    new Set((transactions as MarketplaceTransaction[]).map((transaction) => transaction.orderId)).size !== transactions.length ||
    typeof standardShippingFee !== 'number' || !Number.isFinite(standardShippingFee) || standardShippingFee < 0) {
    throw new Error('Saved marketplace data is invalid and cannot be loaded safely.');
  }
  return {
    lots: value.lots,
    orders: value.orders,
    transactions,
    standardShippingFee,
  };
}

export function saveCropMarketplace(data: CropMarketplaceData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    throw new Error('Marketplace storage is full or unavailable. Remove some stored data and try again.');
  }
}

export function createMarketplaceId(prefix: string): string {
  const suffix = globalThis.crypto?.randomUUID?.().replace(/-/g, '').slice(0, 10).toUpperCase()
    ?? Math.random().toString(36).slice(2, 12).toUpperCase();
  return `${prefix}-${new Date().getFullYear()}-${suffix}`;
}

export function createAuthenticationToken(existingLots: CropSaleLot[]): string {
  let token = '';
  do {
    token = `CROP-AUTH-${createMarketplaceId('KB').slice(-8)}`;
  } while (existingLots.some((lot) => lot.authentication?.token === token));
  return token;
}

export function bestBidAmount(lot: CropSaleLot): number {
  if (!lot.auction) return 0;
  return lot.auction.bids.reduce((highest, bid) => Math.max(highest, bid.amount), lot.auction.startingBid);
}

export function marketReferenceFor(crop: string, category: CropCategory): { local: number; average: number } {
  const match = marketReferences.find((item) => item.crop.toLowerCase() === crop.trim().toLowerCase());
  if (match) return { local: match.local, average: match.average };
  const sameCategory = marketReferences.filter((item) => item.category === category);
  if (!sameCategory.length) return { local: 30, average: 36 };
  return {
    local: Math.round(sameCategory.reduce((sum, item) => sum + item.local, 0) / sameCategory.length),
    average: Math.round(sameCategory.reduce((sum, item) => sum + item.average, 0) / sameCategory.length),
  };
}

export function gradePriceMultiplier(grade: CropGrade): number {
  return grade === 'A' ? 1.12 : grade === 'C' ? 0.75 : 1;
}

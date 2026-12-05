export type QualityGrade = 'A' | 'B' | 'C' | 'Rejected';
export type CropCategory = 'Perishables / Leafy Greens' | 'Root Vegetables' | 'Grains / Pulses' | 'Fruits';
export const cropCategories: CropCategory[] = ['Perishables / Leafy Greens', 'Root Vegetables', 'Grains / Pulses', 'Fruits'];
export interface QualityBatch {
  id: string; farmerId: string; farmerName: string; location: string; crop: string; category: CropCategory;
  weightKg: number; basePrice: number; defectPct: number; moisturePct: number; uniformity: 'High' | 'Medium' | 'Low';
  foreignMatter: boolean; rot: boolean; grade: QualityGrade; pricePerKg: number; payout: number; samplePct: number;
  timestamp: string; disputeReason?: string; disputeStatus?: 'Under Review' | 'Resolved'; photoData?: string;
}
const STORAGE_KEY = 'krishibondhu.quality.batches.v1';
export const moistureRanges: Record<CropCategory, { min: number; max: number }> = {
  'Perishables / Leafy Greens': { min: 80, max: 95 },
  'Root Vegetables': { min: 65, max: 90 },
  'Grains / Pulses': { min: 8, max: 14 },
  'Fruits': { min: 70, max: 90 },
};
export function gradeProduce(input: Pick<QualityBatch, 'category' | 'defectPct' | 'moisturePct' | 'uniformity' | 'foreignMatter' | 'rot'>): QualityGrade {
  if (input.defectPct > 15 || input.foreignMatter || input.rot) return 'Rejected';
  const range = moistureRanges[input.category];
  const optimalMoisture = input.moisturePct >= range.min && input.moisturePct <= range.max;
  if (input.defectPct < 2 && optimalMoisture && input.uniformity === 'High') return 'A';
  if (input.defectPct <= 8) return 'B';
  if (input.defectPct <= 15) return 'C';
  return 'Rejected';
}
export function priceMultiplier(grade: QualityGrade) { return grade === 'A' ? 1.12 : grade === 'C' ? 0.75 : grade === 'Rejected' ? 0 : 1; }
export function loadBatches(): QualityBatch[] {
  try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? JSON.parse(raw) as QualityBatch[] : []; } catch { return []; }
}
export function saveBatches(batches: QualityBatch[]) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(batches)); } catch { /* local demo persistence may be unavailable */ } }
export function createBatchId() { return `KB-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`; }

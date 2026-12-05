import type { SessionUser } from './auth';

export type CertificateRecord = {
  id: string;
  userId: string;
  issueDate: string;
  type: 'member' | 'batch';
  batchId?: string;
  grade?: string;
  status: string;
  fullName: string;
  role: SessionUser['role'];
  location: string;
  profileImage?: string;
};

const STORAGE_PREFIX = 'krishibondhu.profile.certificates.v1';
const MAX_CERTIFICATE_HISTORY = 50;

export function readCertificates(userId: string): CertificateRecord[] {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(`${STORAGE_PREFIX}.${userId}`) || '[]');
    return Array.isArray(value) ? value.filter((item): item is CertificateRecord => Boolean(
      item && typeof item === 'object' &&
      typeof item.id === 'string' && item.userId === userId &&
      typeof item.fullName === 'string' &&
      typeof item.issueDate === 'string' && Number.isFinite(Date.parse(item.issueDate)) &&
      (item.type === 'member' || item.type === 'batch') &&
      (item.role === 'farmer' || item.role === 'visitor')
    )).slice(0, MAX_CERTIFICATE_HISTORY) : [];
  } catch { return []; }
}

export function createCertificate(user: SessionUser, batch?: { id: string; grade: string }): CertificateRecord {
  const now = new Date();
  const id = `KB-CERT-${now.getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  const record: CertificateRecord = {
    id,
    userId: user.id,
    issueDate: now.toISOString(),
    type: batch ? 'batch' : 'member',
    batchId: batch?.id,
    grade: batch?.grade,
    status: batch ? `Grade ${batch.grade} · Quality batch record` : 'Verified Platform Member',
    fullName: user.fullName,
    role: user.role,
    location: user.location?.address || 'Location not provided',
    // Keep localStorage bounded when profile photos are embedded as large data URLs.
    profileImage: user.profileImage && user.profileImage.length <= 60_000 ? user.profileImage : undefined,
  };
  const history = readCertificates(user.id);
  try { window.localStorage.setItem(`${STORAGE_PREFIX}.${user.id}`, JSON.stringify([record, ...history].slice(0, MAX_CERTIFICATE_HISTORY))); }
  catch { throw new Error('Browser storage is full or unavailable. Remove some stored data and try again.'); }
  return record;
}

export type QualityBatchOption = { id: string; grade: string; farmerId?: string; userId?: string; farmerName?: string };
export function readEligibleBatches(user: SessionUser): QualityBatchOption[] {
  const keys = ['krishibondhu.quality.batches.v1', 'krishibondhu.quality.batches', 'krishibondhu.qualityBatches.v1'];
  for (const key of keys) {
    try {
      const parsed: unknown = JSON.parse(window.localStorage.getItem(key) || 'null');
      if (!Array.isArray(parsed)) continue;
      return parsed.filter((item): item is QualityBatchOption => Boolean(
        item && typeof item === 'object' && typeof item.id === 'string' && ['A', 'B', 'C'].includes(String(item.grade).replace(/^Grade\s*/i, '')) &&
        (item.userId === user.id || item.farmerId === user.id || item.farmerName === user.fullName)
      )).map((item) => ({ ...item, grade: String(item.grade).replace(/^Grade\s*/i, '') }));
    } catch { /* try the next known demo key */ }
  }
  return [];
}

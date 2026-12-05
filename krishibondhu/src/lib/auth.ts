/**
 * Local demo authentication for KrishiBondhu.
 *
 * This is intentionally a frontend prototype. Passwords are never stored in
 * plaintext: the browser derives a salted PBKDF2 hash through Web Crypto.
 * Real deployments must authenticate on a server and use a real OTP provider.
 */
export type UserRole = 'farmer' | 'buyer' | 'visitor';

export interface FarmLocation {
  address: string;
  latitude?: number;
  longitude?: number;
}

interface StoredUser {
  id: string;
  fullName: string;
  contact: string;
  normalizedContact: string;
  role: UserRole;
  roles?: UserRole[];
  location?: FarmLocation;
  profileImage?: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

export type SessionUser = Omit<StoredUser, 'normalizedContact' | 'passwordSalt' | 'passwordHash'>;

export function hasUserRole(user: Pick<SessionUser, 'role' | 'roles'> | null | undefined, role: UserRole): boolean {
  return Boolean(user && (user.role === role || (Array.isArray(user.roles) && user.roles.includes(role))));
}

const USERS_KEY = 'krishibondhu.auth.users.v1';
const SESSION_KEY = 'krishibondhu.auth.session.v1';
const PBKDF2_ITERATIONS = 120_000;
export const DEMO_OTP_CODE = '123456';

const encoder = new TextEncoder();

export function normalizeContact(contact: string): string {
  const trimmed = contact.trim();
  return trimmed.includes('@')
    ? trimmed.toLocaleLowerCase()
    : trimmed.replace(/[\s().-]/g, '');
}

export function isValidContact(contact: string): boolean {
  const value = contact.trim();
  if (value.includes('@')) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  const phone = value.replace(/[\s().-]/g, '');
  return /^\+?\d{8,15}$/.test(phone);
}

function readUsers(): StoredUser[] {
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is StoredUser => Boolean(
      item && typeof item === 'object' &&
      typeof item.id === 'string' &&
      typeof item.fullName === 'string' &&
      typeof item.normalizedContact === 'string' &&
      typeof item.passwordSalt === 'string' &&
      typeof item.passwordHash === 'string' &&
      (item.role === 'farmer' || item.role === 'buyer' || item.role === 'visitor') &&
      (item.roles === undefined || (Array.isArray(item.roles) && item.roles.every((role: unknown) =>
        role === 'farmer' || role === 'buyer' || role === 'visitor')))
    ));
  } catch {
    return [];
  }
}

function saveUsers(users: StoredUser[]): void {
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    throw new Error('Browser storage is full or unavailable. Please use a smaller profile photo and try again.');
  }
}

function publicUser(user: StoredUser): SessionUser {
  const { normalizedContact: _normalizedContact, passwordSalt: _passwordSalt, passwordHash: _passwordHash, ...safe } = user;
  return safe;
}

function createSalt(): Uint8Array {
  if (!globalThis.crypto?.getRandomValues || !globalThis.crypto?.subtle) {
    throw new Error('Secure browser cryptography is unavailable. Open the app on localhost or HTTPS and try again.');
  }
  return globalThis.crypto.getRandomValues(new Uint8Array(16));
}

function toHex(bytes: ArrayBuffer | Uint8Array): string {
  const array = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

async function hashPassword(password: string, salt: Uint8Array): Promise<string> {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Secure browser cryptography is unavailable. Open the app on localhost or HTTPS and try again.');
  }
  const key = await globalThis.crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await globalThis.crypto.subtle.deriveBits({
    name: 'PBKDF2',
    salt,
    iterations: PBKDF2_ITERATIONS,
    hash: 'SHA-256',
  }, key, 256);
  return toHex(bits);
}

function findUser(contact: string): StoredUser | undefined {
  const normalized = normalizeContact(contact);
  return readUsers().find((user) => user.normalizedContact === normalized);
}

function setSession(user: StoredUser): void {
  try {
    window.localStorage.setItem(SESSION_KEY, user.id);
  } catch {
    throw new Error('Could not save your session in this browser. Please check browser storage settings.');
  }
}

export function getCurrentSessionUser(): SessionUser | null {
  try {
    const id = window.localStorage.getItem(SESSION_KEY);
    if (!id) return null;
    const user = readUsers().find((candidate) => candidate.id === id);
    return user ? publicUser(user) : null;
  } catch {
    return null;
  }
}

export function getUserContactById(userId: string): string | undefined {
  const user = readUsers().find((candidate) => candidate.id === userId);
  return typeof user?.contact === 'string' && user.contact.trim() ? user.contact : undefined;
}

export async function registerUser(input: {
  fullName: string;
  contact: string;
  password: string;
  role: UserRole;
  location?: FarmLocation;
  profileImage?: string;
}): Promise<SessionUser> {
  const fullName = input.fullName.trim();
  const contact = input.contact.trim();
  if (fullName.length < 2) throw new Error('Please enter your full name.');
  if (!isValidContact(contact)) throw new Error('Enter a valid email address or mobile number.');
  if (input.password.length < 8) throw new Error('Use a password with at least 8 characters.');
  if (input.role === 'farmer' && !input.location?.address.trim() && !(Number.isFinite(input.location?.latitude) && Number.isFinite(input.location?.longitude))) {
    throw new Error('Farmers must provide an address or GPS coordinates.');
  }
  const normalizedContact = normalizeContact(contact);
  const users = readUsers();
  if (users.some((user) => user.normalizedContact === normalizedContact)) {
    throw new Error('An account with this email or phone number already exists. Please sign in instead.');
  }

  const salt = createSalt();
  const passwordHash = await hashPassword(input.password, salt);
  const user: StoredUser = {
    id: globalThis.crypto?.randomUUID?.() ?? `kb-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    fullName,
    contact,
    normalizedContact,
    role: input.role,
    ...(input.location ? { location: input.location } : {}),
    ...(input.profileImage ? { profileImage: input.profileImage } : {}),
    passwordSalt: toHex(salt),
    passwordHash,
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  saveUsers(users);
  setSession(user);
  return publicUser(user);
}

export async function signInWithPassword(contact: string, password: string): Promise<SessionUser> {
  const user = findUser(contact);
  if (!user) throw new Error('No account found for that contact, or the password is incorrect.');
  const candidate = await hashPassword(password, fromHex(user.passwordSalt));
  if (candidate !== user.passwordHash) throw new Error('No account found for that contact, or the password is incorrect.');
  setSession(user);
  return publicUser(user);
}

export function signInWithDemoOtp(contact: string, otp: string): SessionUser {
  if (otp.trim() !== DEMO_OTP_CODE) throw new Error('The demo OTP is incorrect. Use the code shown on this screen.');
  const user = findUser(contact);
  if (!user) throw new Error('No account found for that contact. Please register first.');
  setSession(user);
  return publicUser(user);
}

export function signOut(): void {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // The in-memory session is still cleared by App if storage is unavailable.
  }
}

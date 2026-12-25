import crypto from 'node:crypto';
import type {
  AuthResponse,
  AuthUser,
  GoogleAuthRequest,
  SignInRequest,
  SignUpRequest,
} from '@cubedsa/shared/api';
import { env } from '../config/env.js';
import { HttpError } from '../middleware/errorHandler.js';

interface StoredUser extends AuthUser {
  passwordHash?: string;
}

const usersById = new Map<string, StoredUser>();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_.-]{3,24}$/;
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function toPublicUser(user: StoredUser): AuthUser {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    provider: user.provider,
    createdAt: user.createdAt,
  };
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuffer = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuffer.length) return false;
  return crypto.timingSafeEqual(derived, keyBuffer);
}

function signToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ sub: userId, exp: Date.now() + TOKEN_TTL_MS })
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', env.authSecret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

export function verifyToken(token: string): AuthUser {
  const [payloadB64, signature] = token.split('.');
  if (!payloadB64 || !signature) {
    throw new HttpError(401, 'Invalid session token.', 'INVALID_TOKEN');
  }

  const expectedSig = crypto
    .createHmac('sha256', env.authSecret)
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    throw new HttpError(401, 'Invalid session signature.', 'INVALID_TOKEN');
  }

  let parsed: { sub?: string; exp?: number };
  try {
    parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  } catch {
    throw new HttpError(401, 'Malformed session token.', 'INVALID_TOKEN');
  }

  if (!parsed.sub || !parsed.exp || parsed.exp < Date.now()) {
    throw new HttpError(401, 'Session has expired. Please sign in again.', 'TOKEN_EXPIRED');
  }

  const user = usersById.get(parsed.sub);
  if (!user) {
    throw new HttpError(401, 'User account no longer exists.', 'USER_NOT_FOUND');
  }

  return toPublicUser(user);
}

function findUserByEmail(email: string): StoredUser | undefined {
  const normalized = email.trim().toLowerCase();
  for (const user of usersById.values()) {
    if (user.email.toLowerCase() === normalized) return user;
  }
  return undefined;
}

function findUserByUsername(username: string): StoredUser | undefined {
  const normalized = username.trim().toLowerCase();
  for (const user of usersById.values()) {
    if (user.username.toLowerCase() === normalized) return user;
  }
  return undefined;
}

export function signUpUser(payload: SignUpRequest): AuthResponse {
  const username = payload.username.trim();
  const email = payload.email.trim().toLowerCase();
  const password = payload.password;

  if (!USERNAME_REGEX.test(username)) {
    throw new HttpError(
      400,
      'Username must be 3–24 characters using letters, numbers, underscores, dots, or hyphens.',
      'INVALID_USERNAME'
    );
  }
  if (!EMAIL_REGEX.test(email)) {
    throw new HttpError(400, 'Please enter a valid email address.', 'INVALID_EMAIL');
  }
  if (password.length < 8) {
    throw new HttpError(
      400,
      'Password must be at least 8 characters long.',
      'WEAK_PASSWORD'
    );
  }

  if (findUserByEmail(email)) {
    throw new HttpError(
      409,
      'An account with this email already exists.',
      'EMAIL_TAKEN'
    );
  }
  if (findUserByUsername(username)) {
    throw new HttpError(
      409,
      'This username is already taken.',
      'USERNAME_TAKEN'
    );
  }

  const user: StoredUser = {
    id: crypto.randomUUID(),
    username,
    email,
    provider: 'local',
    createdAt: new Date().toISOString(),
    passwordHash: hashPassword(password),
  };

  usersById.set(user.id, user);
  return {
    user: toPublicUser(user),
    token: signToken(user.id),
  };
}

export function signInUser(payload: SignInRequest): AuthResponse {
  const identifier = payload.identifier.trim();
  const password = payload.password;

  if (!identifier || !password) {
    throw new HttpError(
      400,
      'Username or email and password are required.',
      'VALIDATION_ERROR'
    );
  }

  const user = identifier.includes('@')
    ? findUserByEmail(identifier)
    : findUserByUsername(identifier);

  if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
    throw new HttpError(
      401,
      'Invalid username/email or password.',
      'INVALID_CREDENTIALS'
    );
  }

  return {
    user: toPublicUser(user),
    token: signToken(user.id),
  };
}

export function authenticateWithGoogle(payload: GoogleAuthRequest): AuthResponse {
  const email = payload.email.trim().toLowerCase();
  const rawUsername = payload.username.trim();

  if (!EMAIL_REGEX.test(email)) {
    throw new HttpError(400, 'Please enter a valid Google email address.', 'INVALID_EMAIL');
  }

  let user = findUserByEmail(email);
  if (!user) {
    const baseName = (rawUsername || email.split('@')[0] || 'learner')
      .replace(/[^a-zA-Z0-9_.-]/g, '_')
      .slice(0, 20);
    let candidate = baseName.length >= 3 ? baseName : `user_${baseName}`;
    let suffix = 1;
    while (findUserByUsername(candidate)) {
      candidate = `${baseName.slice(0, 18)}_${suffix++}`;
    }

    user = {
      id: crypto.randomUUID(),
      username: candidate,
      email,
      provider: 'google',
      createdAt: new Date().toISOString(),
    };
    usersById.set(user.id, user);
  }

  return {
    user: toPublicUser(user),
    token: signToken(user.id),
  };
}

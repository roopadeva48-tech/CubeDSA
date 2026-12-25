import type {
  AuthResponse,
  AuthUser,
  GoogleAuthRequest,
  SignInRequest,
  SignUpRequest,
} from '@cubedsa/shared/api';
import { apiClient, isBackendUnavailableError } from './apiClient';

const SESSION_STORAGE_KEY = 'cubedsa_auth_session_v1';
const LOCAL_USERS_KEY = 'cubedsa_local_users_v1';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_.-]{3,24}$/;

interface LocalStoredUser extends AuthUser {
  password?: string;
}

export interface AuthSession {
  user: AuthUser;
  token: string;
  mode: 'backend' | 'local';
}

function readLocalUsers(): LocalStoredUser[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_USERS_KEY);
    return raw ? (JSON.parse(raw) as LocalStoredUser[]) : [];
  } catch {
    return [];
  }
}

function writeLocalUsers(users: LocalStoredUser[]): void {
  window.localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}

function toPublicUser(user: LocalStoredUser): AuthUser {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    provider: user.provider,
    createdAt: user.createdAt,
  };
}

export function saveSession(session: AuthSession, remember = true): void {
  const serialized = JSON.stringify(session);
  if (remember) {
    window.localStorage.setItem(SESSION_STORAGE_KEY, serialized);
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } else {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, serialized);
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  }
}

export function loadSession(): AuthSession | null {
  try {
    const raw =
      window.sessionStorage.getItem(SESSION_STORAGE_KEY) ??
      window.localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  window.localStorage.removeItem(SESSION_STORAGE_KEY);
  window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
}

function localSignUp(payload: SignUpRequest): AuthResponse {
  const username = payload.username.trim();
  const email = payload.email.trim().toLowerCase();
  const password = payload.password;

  if (!USERNAME_REGEX.test(username)) {
    throw new Error(
      'Username must be 3–24 characters using letters, numbers, underscores, dots, or hyphens.'
    );
  }
  if (!EMAIL_REGEX.test(email)) {
    throw new Error('Please enter a valid email address.');
  }
  if (password.length < 8) {
    throw new Error('Password must be at least 8 characters long.');
  }

  const users = readLocalUsers();
  if (users.some((u) => u.email.toLowerCase() === email)) {
    throw new Error('An account with this email already exists.');
  }
  if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
    throw new Error('This username is already taken.');
  }

  const created: LocalStoredUser = {
    id: crypto.randomUUID ? crypto.randomUUID() : `user-${Date.now()}`,
    username,
    email,
    provider: 'local',
    createdAt: new Date().toISOString(),
    password,
  };
  users.push(created);
  writeLocalUsers(users);

  return {
    user: toPublicUser(created),
    token: `local_${created.id}`,
  };
}

function localSignIn(payload: SignInRequest): AuthResponse {
  const identifier = payload.identifier.trim().toLowerCase();
  const password = payload.password;

  if (!identifier || !password) {
    throw new Error('Username or email and password are required.');
  }

  const users = readLocalUsers();
  const user = users.find((u) =>
    identifier.includes('@')
      ? u.email.toLowerCase() === identifier
      : u.username.toLowerCase() === identifier
  );

  if (!user || user.password !== password) {
    throw new Error('Invalid username/email or password.');
  }

  return {
    user: toPublicUser(user),
    token: `local_${user.id}`,
  };
}

function localGoogleAuth(payload: GoogleAuthRequest): AuthResponse {
  const email = payload.email.trim().toLowerCase();
  if (!EMAIL_REGEX.test(email)) {
    throw new Error('Please enter a valid Google email address.');
  }

  const users = readLocalUsers();
  let user = users.find((u) => u.email.toLowerCase() === email);
  if (!user) {
    const rawBase = (payload.username.trim() || email.split('@')[0] || 'learner')
      .replace(/[^a-zA-Z0-9_.-]/g, '_')
      .slice(0, 20);
    let candidate = rawBase.length >= 3 ? rawBase : `user_${rawBase}`;
    let suffix = 1;
    while (users.some((u) => u.username.toLowerCase() === candidate.toLowerCase())) {
      candidate = `${rawBase.slice(0, 18)}_${suffix++}`;
    }

    user = {
      id: crypto.randomUUID ? crypto.randomUUID() : `google-${Date.now()}`,
      username: candidate,
      email,
      provider: 'google',
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    writeLocalUsers(users);
  }

  return {
    user: toPublicUser(user),
    token: `local_${user.id}`,
  };
}

export const authService = {
  async signUp(payload: SignUpRequest, remember = true): Promise<AuthSession> {
    try {
      const res = await apiClient.signUp(payload);
      const session: AuthSession = { ...res, mode: 'backend' };
      saveSession(session, remember);
      return session;
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      const res = localSignUp(payload);
      const session: AuthSession = { ...res, mode: 'local' };
      saveSession(session, remember);
      return session;
    }
  },

  async signIn(payload: SignInRequest, remember = true): Promise<AuthSession> {
    try {
      const res = await apiClient.signIn(payload);
      const session: AuthSession = { ...res, mode: 'backend' };
      saveSession(session, remember);
      return session;
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      const res = localSignIn(payload);
      const session: AuthSession = { ...res, mode: 'local' };
      saveSession(session, remember);
      return session;
    }
  },

  async continueWithGoogle(
    payload: GoogleAuthRequest,
    remember = true
  ): Promise<AuthSession> {
    try {
      const res = await apiClient.googleAuth(payload);
      const session: AuthSession = { ...res, mode: 'backend' };
      saveSession(session, remember);
      return session;
    } catch (err) {
      if (!isBackendUnavailableError(err)) throw err;
      const res = localGoogleAuth(payload);
      const session: AuthSession = { ...res, mode: 'local' };
      saveSession(session, remember);
      return session;
    }
  },

  async restoreSession(): Promise<AuthSession | null> {
    const existing = loadSession();
    if (!existing) return null;
    if (existing.mode === 'local') return existing;

    try {
      const { user } = await apiClient.getMe(existing.token);
      return { ...existing, user };
    } catch (err) {
      if (isBackendUnavailableError(err)) {
        return existing;
      }
      clearSession();
      return null;
    }
  },
};

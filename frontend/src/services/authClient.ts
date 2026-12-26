const API_V1_BASE = import.meta.env.VITE_API_V1_BASE_URL ?? '/api/v1';

export interface UserResponse {
  id: string;
  email: string;
  username: string;
  role: string;
  avatar_url: string | null;
  preferred_language: string;
  ai_mode_default: boolean;
  reduced_motion: boolean;
  low_power_visualization: boolean;
  email_verified_at: string | null;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: UserResponse;
}

export interface OAuthProvidersOut {
  google: boolean;
  github: boolean;
}

export interface OAuthAuthorizeOut {
  provider: string;
  authorize_url: string;
}

export interface SessionOut {
  id: string;
  family_id: string;
  user_agent: string | null;
  ip_address: string | null;
  created_at: string;
  expires_at: string;
  is_current: boolean;
}

export class AuthApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, message: string, code = 'AUTH_ERROR') {
    super(message);
    this.name = 'AuthApiError';
    this.status = status;
    this.code = code;
  }
}

async function authFetch<T>(
  path: string,
  options: RequestInit = {},
  accessToken?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) ?? {}),
  };
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  const res = await fetch(`${API_V1_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message =
      data?.message || data?.detail || `Request failed (${res.status})`;
    const code = data?.code || 'REQUEST_FAILED';
    throw new AuthApiError(res.status, message, code);
  }

  return data as T;
}

export const authClient = {
  register(payload: { email: string; username: string; password: string }) {
    return authFetch<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload: { email: string; password: string }) {
    return authFetch<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  refresh() {
    return authFetch<AuthResponse>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },

  logout(accessToken?: string | null) {
    return authFetch<void>(
      '/auth/logout',
      { method: 'POST' },
      accessToken
    );
  },

  forgotPassword(email: string) {
    return authFetch<{ message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  resetPassword(token: string, new_password: string) {
    return authFetch<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, new_password }),
    });
  },

  verifyEmail(token: string) {
    return authFetch<{ message: string }>('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  },

  getOAuthProviders() {
    return authFetch<OAuthProvidersOut>('/auth/oauth/providers');
  },

  getOAuthAuthorizeUrl(provider: 'google' | 'github') {
    return authFetch<OAuthAuthorizeOut>(`/auth/oauth/${provider}/login`);
  },

  getMe(accessToken: string) {
    return authFetch<UserResponse>('/users/me', {}, accessToken);
  },

  updatePreferences(
    accessToken: string,
    prefs: Partial<{
      preferred_language: string;
      ai_mode_default: boolean;
      reduced_motion: boolean;
      low_power_visualization: boolean;
    }>
  ) {
    return authFetch<UserResponse>(
      '/users/me/preferences',
      {
        method: 'PATCH',
        body: JSON.stringify(prefs),
      },
      accessToken
    );
  },

  listSessions(accessToken: string) {
    return authFetch<SessionOut[]>('/users/me/sessions', {}, accessToken);
  },

  revokeSession(accessToken: string, sessionId: string) {
    return authFetch<void>(
      `/users/me/sessions/${sessionId}`,
      { method: 'DELETE' },
      accessToken
    );
  },

  revokeAllOtherSessions(accessToken: string) {
    return authFetch<void>(
      '/users/me/sessions',
      { method: 'DELETE' },
      accessToken
    );
  },
};

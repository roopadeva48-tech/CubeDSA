import type {
  AiExplainRequest,
  AiExplainResponse,
  ApiErrorResponse,
  AuthMeResponse,
  AuthResponse,
  GoogleAuthRequest,
  HealthCheckResponse,
  SignInRequest,
  SignUpRequest,
} from '@cubedsa/shared/api';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api';

export class ApiRequestError extends Error {
  public readonly status: number;
  public readonly code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
  }
}

export function isBackendUnavailableError(error: unknown): boolean {
  if (error instanceof ApiRequestError) {
    return error.status >= 502 && error.status <= 504;
  }
  return error instanceof TypeError;
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status}`;
    let errorCode: string | undefined;
    try {
      const body = (await response.json()) as ApiErrorResponse & {
        message?: string;
        detail?: string;
      };
      if (body?.error) {
        errorMessage = body.error;
      } else if (body?.message) {
        errorMessage = body.message;
      } else if (body?.detail) {
        errorMessage = body.detail;
      }
      errorCode = body?.code;
    } catch {
      // Fall back to HTTP status error when response body is not JSON.
    }
    throw new ApiRequestError(response.status, errorMessage, errorCode);
  }

  return (await response.json()) as T;
}

export const apiClient = {
  getHealth(): Promise<HealthCheckResponse> {
    return requestJson<HealthCheckResponse>('/health');
  },

  explainStep(payload: AiExplainRequest): Promise<AiExplainResponse> {
    return requestJson<AiExplainResponse>('/ai/explain', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async signUp(payload: SignUpRequest): Promise<AuthResponse> {
    const res = await requestJson<{ access_token: string; user: AuthResponse['user'] }>(
      '/v1/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    return { token: res.access_token, user: res.user };
  },

  async signIn(payload: SignInRequest): Promise<AuthResponse> {
    const raw = payload as unknown as {
      email?: string;
      identifier?: string;
      password: string;
    };
    const res = await requestJson<{ access_token: string; user: AuthResponse['user'] }>(
      '/v1/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({
          email: raw.email ?? raw.identifier ?? '',
          password: raw.password,
        }),
      }
    );
    return { token: res.access_token, user: res.user };
  },

  googleAuth(payload: GoogleAuthRequest): Promise<AuthResponse> {
    return requestJson<AuthResponse>('/auth/google', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getMe(token: string): Promise<AuthMeResponse> {
    const user = await requestJson<AuthResponse['user']>('/v1/users/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return { user };
  },
};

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
      const body = (await response.json()) as ApiErrorResponse;
      if (body?.error) {
        errorMessage = body.error;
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

  signUp(payload: SignUpRequest): Promise<AuthResponse> {
    return requestJson<AuthResponse>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  signIn(payload: SignInRequest): Promise<AuthResponse> {
    return requestJson<AuthResponse>('/auth/signin', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  googleAuth(payload: GoogleAuthRequest): Promise<AuthResponse> {
    return requestJson<AuthResponse>('/auth/google', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getMe(token: string): Promise<AuthMeResponse> {
    return requestJson<AuthMeResponse>('/auth/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },
};

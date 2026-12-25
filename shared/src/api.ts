import type { AlgorithmId, VisualizerMode } from './dsa.js';

export interface HealthCheckResponse {
  status: 'ok';
  service: string;
  timestamp: string;
  aiConfigured: boolean;
}

export interface AiExplainRequest {
  mode: VisualizerMode;
  algorithm: AlgorithmId;
  stepIndex: number;
  narration: string;
  question?: string;
}

export interface AiExplainResponse {
  explanation: string;
  model: string;
}

export interface ApiErrorResponse {
  error: string;
  code?: string;
}

export type AuthProvider = 'local' | 'google';

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  provider: AuthProvider;
  createdAt: string;
}

export interface SignUpRequest {
  username: string;
  email: string;
  password: string;
}

export interface SignInRequest {
  /** Accepts either username or email ID */
  identifier: string;
  password: string;
}

export interface GoogleAuthRequest {
  email: string;
  username: string;
}

export interface AuthResponse {
  user: AuthUser;
  token: string;
}

export interface AuthMeResponse {
  user: AuthUser;
}

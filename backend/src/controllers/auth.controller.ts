import type { NextFunction, Request, Response } from 'express';
import type {
  AuthMeResponse,
  AuthResponse,
  GoogleAuthRequest,
  SignInRequest,
  SignUpRequest,
} from '@cubedsa/shared/api';
import { HttpError } from '../middleware/errorHandler.js';
import {
  authenticateWithGoogle,
  signInUser,
  signUpUser,
  verifyToken,
} from '../services/auth.service.js';

export function postSignUp(
  req: Request<unknown, AuthResponse, Partial<SignUpRequest>>,
  res: Response<AuthResponse>,
  next: NextFunction
): void {
  try {
    const { username, email, password } = req.body ?? {};
    if (!username || !email || !password) {
      throw new HttpError(
        400,
        'Username, email, and password are required.',
        'VALIDATION_ERROR'
      );
    }

    const result = signUpUser({ username, email, password });
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export function postSignIn(
  req: Request<unknown, AuthResponse, Partial<SignInRequest>>,
  res: Response<AuthResponse>,
  next: NextFunction
): void {
  try {
    const { identifier, password } = req.body ?? {};
    if (!identifier || !password) {
      throw new HttpError(
        400,
        'Username or email and password are required.',
        'VALIDATION_ERROR'
      );
    }

    const result = signInUser({ identifier, password });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export function postGoogleAuth(
  req: Request<unknown, AuthResponse, Partial<GoogleAuthRequest>>,
  res: Response<AuthResponse>,
  next: NextFunction
): void {
  try {
    const { email, username } = req.body ?? {};
    if (!email) {
      throw new HttpError(400, 'Google email is required.', 'VALIDATION_ERROR');
    }

    const result = authenticateWithGoogle({
      email,
      username: username ?? email.split('@')[0] ?? 'learner',
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export function getMe(
  req: Request,
  res: Response<AuthMeResponse>,
  next: NextFunction
): void {
  try {
    const authHeader = req.headers.authorization ?? '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      throw new HttpError(401, 'Authorization token is required.', 'UNAUTHORIZED');
    }

    const user = verifyToken(token);
    res.json({ user });
  } catch (error) {
    next(error);
  }
}

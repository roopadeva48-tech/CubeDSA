import { Router } from 'express';
import {
  getMe,
  postGoogleAuth,
  postSignIn,
  postSignUp,
} from '../controllers/auth.controller.js';

export const authRouter = Router();

authRouter.post('/signup', postSignUp);
authRouter.post('/signin', postSignIn);
authRouter.post('/google', postGoogleAuth);
authRouter.get('/me', getMe);

import { Router } from 'express';
import {
  register,
  login,
  forgotPasswordController,
  resetPasswordController,
  refresh,
} from './auth.controller';
import { validateRequest } from '@middlewares/validateRequest';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from './auth.validation';
import rateLimit from 'express-rate-limit';
import { RATE_LIMIT_CONFIG } from '@shared/constants';

const router = Router();

// Rate limiter for auth endpoints (stricter limits)
const authRateLimiter = rateLimit({
  windowMs: RATE_LIMIT_CONFIG.WINDOW_MS,
  max: RATE_LIMIT_CONFIG.AUTH_MAX_REQUESTS,
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Public routes
router.post('/register', authRateLimiter, validateRequest(registerSchema), register);
router.post('/login', authRateLimiter, validateRequest(loginSchema), login);
router.post('/forgot-password', authRateLimiter, validateRequest(forgotPasswordSchema), forgotPasswordController);
router.post('/reset-password', authRateLimiter, validateRequest(resetPasswordSchema), resetPasswordController);
router.post('/refresh', refresh);

export default router;
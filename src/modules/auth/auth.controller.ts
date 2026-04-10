import type { Request, Response, NextFunction } from 'express';
import {
  registerUser,
  loginUser,
  forgotPassword,
  resetPassword,
  refreshAccessToken,
} from './auth.service';
import { SUCCESS_MESSAGES } from '@shared/constants';
import type { ApiResponse } from '@shared/types';

/**
 * Register a new user
 * POST /auth/register
 */
export async function register(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await registerUser(req.body);

    const response: ApiResponse<typeof result> = {
      success: true,
      message: SUCCESS_MESSAGES.USER_CREATED,
      data: result,
    };

    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Login user
 * POST /auth/login
 */
export async function login(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await loginUser(req.body);

    const response: ApiResponse<typeof result> = {
      success: true,
      message: SUCCESS_MESSAGES.LOGIN_SUCCESSFUL,
      data: result,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Forgot password - initiate password reset
 * POST /auth/forgot-password
 */
export async function forgotPasswordController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await forgotPassword(req.body);

    const response: ApiResponse<typeof result> = {
      success: true,
      message: result.message,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Reset password - complete password reset
 * POST /auth/reset-password
 */
export async function resetPasswordController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await resetPassword(req.body);

    const response: ApiResponse<typeof result> = {
      success: true,
      message: result.message,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Refresh access token
 * POST /auth/refresh
 */
export async function refresh(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      const response: ApiResponse = {
        success: false,
        message: 'Refresh token is required',
      };
      res.status(400).json(response);
      return;
    }

    const result = await refreshAccessToken(refreshToken);

    const response: ApiResponse<typeof result> = {
      success: true,
      message: 'Access token refreshed successfully',
      data: result,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}
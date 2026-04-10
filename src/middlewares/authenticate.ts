import type { Request, Response, NextFunction } from 'express';
import { verifyToken, AuthError } from '@modules/auth/auth.service';
import type { ApiResponse, AuthRequest } from '@shared/types';
import { ERROR_CODES } from '@shared/constants';

/**
 * Middleware to authenticate requests using JWT
 * Expects Authorization header with Bearer token
 */
export function authenticate(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): void {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const response: ApiResponse = {
        success: false,
        message: 'Access token is required',
        error: {
          code: ERROR_CODES.AUTH_TOKEN_INVALID,
          message: 'Please provide a valid access token in the Authorization header',
        },
      };

      res.status(401).json(response);
      return;
    }

    // Extract token
    const token = authHeader.substring(7);

    // Verify token
    const decoded = verifyToken(token);

    // Attach user info to request
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
    };

    next();
  } catch (error) {
    if (error instanceof AuthError) {
      const response: ApiResponse = {
        success: false,
        message: error.message,
        error: {
          code: error.code,
          message: error.message,
        },
      };

      res.status(error.statusCode).json(response);
      return;
    }

    next(error);
  }
}

/**
 * Optional authentication - attaches user if token is valid, but doesn't block
 * Useful for endpoints that can work with or without authentication
 */
export function optionalAuth(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): void {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = verifyToken(token);

      req.user = {
        userId: decoded.userId,
        email: decoded.email,
      };
    }

    next();
  } catch (error) {
    // If authentication fails, just continue without user
    next();
  }
}
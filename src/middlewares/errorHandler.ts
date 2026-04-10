import type { Request, Response, NextFunction } from 'express';
import type { ApiResponse } from '@shared/types';
import { ERROR_CODES } from '@shared/constants';

/**
 * Custom Application Error class
 */
export class AppError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number = 500,
    public isOperational = true
  ) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Global error handling middleware
 */
export function errorHandler(
  err: Error | AppError,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Default error values
  let statusCode = 500;
  let code = ERROR_CODES.INTERNAL_ERROR;
  let message = 'Internal server error';
  let details: Record<string, unknown> | undefined;

  // Handle AppError (our custom error)
  if (err instanceof AppError) {
    statusCode = err.statusCode;
    code = err.code;
    message = err.message;
  }
  // Handle Prisma errors
  else if (err.name === 'PrismaClientKnownRequestError') {
    statusCode = 400;
    code = ERROR_CODES.DATABASE_ERROR;
    
    // Handle unique constraint violation
    if ((err as { code?: string }).code === 'P2002') {
      statusCode = 409;
      code = ERROR_CODES.DUPLICATE_ENTRY;
      message = 'A resource with this value already exists';
    }
    // Handle record not found
    else if ((err as { code?: string }).code === 'P2025') {
      statusCode = 404;
      code = ERROR_CODES.NOT_FOUND;
      message = 'Resource not found';
    }
  }
  // Handle Zod validation errors (if not already handled)
  else if (err.name === 'ZodError') {
    statusCode = 400;
    code = ERROR_CODES.VALIDATION_ERROR;
    message = 'Validation error';
  }
  // Handle JSON parsing errors
  else if (err instanceof SyntaxError && 'body' in err) {
    statusCode = 400;
    code = ERROR_CODES.VALIDATION_ERROR;
    message = 'Invalid JSON in request body';
  }
  // Handle other errors
  else {
    message = err.message || message;
    
    // Log error for debugging (in production, use a proper logging service)
    console.error('Unhandled error:', err);
  }

  // Build response
  const response: ApiResponse = {
    success: false,
    message,
    error: {
      code,
      message,
    },
  };

  // Add stack trace in development
  if (process.env.NODE_ENV === 'development') {
    (response.error as { stack?: string }).stack = err.stack;
  }

  res.status(statusCode).json(response);
}

/**
 * Async handler wrapper to catch promise rejections
 * This allows us to use async/await in route handlers without try-catch
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
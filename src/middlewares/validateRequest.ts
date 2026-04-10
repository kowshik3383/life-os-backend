import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import type { ApiResponse } from '@shared/types';
import { ERROR_CODES } from '@shared/constants';

/**
 * Middleware for validating requests using Zod schemas
 */
export function validateRequest(schema: z.ZodType<unknown>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      // Parse and validate the request data
      const validatedData = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      }) as Record<string, unknown>;
      
      // If validation passes, update req with validated data
      if ('body' in validatedData && validatedData.body) {
        req.body = validatedData.body as typeof req.body;
      }
      if ('query' in validatedData && validatedData.query) {
        req.query = validatedData.query as typeof req.query;
      }
      if ('params' in validatedData && validatedData.params) {
        req.params = validatedData.params as typeof req.params;
      }
      
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const details: Record<string, string[]> = {};
        
        error.issues.forEach((err) => {
          const path = err.path.join('.');
          if (!details[path]) {
            details[path] = [];
          }
          details[path].push(err.message);
        });

        const response: ApiResponse = {
          success: false,
          message: 'Validation error',
          error: {
            code: ERROR_CODES.VALIDATION_ERROR,
            message: 'Invalid request data',
            details,
          },
        };

        res.status(400).json(response);
        return;
      }
      
      next(error);
    }
  };
}
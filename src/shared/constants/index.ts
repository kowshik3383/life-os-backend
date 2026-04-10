/**
 * Application constants
 */

// JWT Configuration
export const JWT_CONFIG = {
  ACCESS_TOKEN_EXPIRES_IN: '15m',
  REFRESH_TOKEN_EXPIRES_IN: '7d',
};

// Security Configuration
export const SECURITY_CONFIG = {
  BCRYPT_ROUNDS: 12,
  PASSWORD_MIN_LENGTH: 8,
  RESET_TOKEN_EXPIRES_IN: 3600000, // 1 hour in milliseconds
};

// Rate Limiting Configuration
export const RATE_LIMIT_CONFIG = {
  WINDOW_MS: 15 * 60 * 1000, // 15 minutes
  MAX_REQUESTS: 100,
  AUTH_MAX_REQUESTS: 5, // Stricter limit for auth endpoints
};

// Pagination Defaults
export const PAGINATION_DEFAULTS = {
  PAGE: 1,
  LIMIT: 20,
  MAX_LIMIT: 100,
};

// Water Intake Targets (ml)
export const WATER_TARGETS = {
  DAILY_GOAL: 2000,
  MINIMUM: 500,
};

// Sleep Targets (hours)
export const SLEEP_TARGETS = {
  MINIMUM: 7,
  MAXIMUM: 9,
  IDEAL: 8,
};

// Mood Values (matching Prisma enum order)
export const MOOD_VALUES = {
  VERY_UNHAPPY: 0,
  UNHAPPY: 1,
  NEUTRAL: 2,
  HAPPY: 3,
  VERY_HAPPY: 4,
};

// Error Codes
export const ERROR_CODES = {
  // Authentication
  AUTH_INVALID_CREDENTIALS: 'AUTH_INVALID_CREDENTIALS',
  AUTH_TOKEN_EXPIRED: 'AUTH_TOKEN_EXPIRED',
  AUTH_TOKEN_INVALID: 'AUTH_TOKEN_INVALID',
  AUTH_USER_NOT_FOUND: 'AUTH_USER_NOT_FOUND',
  AUTH_EMAIL_EXISTS: 'AUTH_EMAIL_EXISTS',
  AUTH_RESET_TOKEN_INVALID: 'AUTH_RESET_TOKEN_INVALID',
  AUTH_RESET_TOKEN_EXPIRED: 'AUTH_RESET_TOKEN_EXPIRED',
  
  // Validation
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  
  // Not Found
  NOT_FOUND: 'NOT_FOUND',
  
  // Server Errors
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  
  // Business Logic
  ALREADY_COMPLETED: 'ALREADY_COMPLETED',
  INVALID_DATE: 'INVALID_DATE',
  DUPLICATE_ENTRY: 'DUPLICATE_ENTRY',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  USER_CREATED: 'User created successfully',
  LOGIN_SUCCESSFUL: 'Login successful',
  LOGOUT_SUCCESSFUL: 'Logout successful',
  PASSWORD_RESET: 'Password reset successfully',
  RESET_EMAIL_SENT: 'Password reset email sent',
  TASK_CREATED: 'Task created successfully',
  TASK_UPDATED: 'Task updated successfully',
  TASK_DELETED: 'Task deleted successfully',
  HABIT_CREATED: 'Habit created successfully',
  HABIT_UPDATED: 'Habit updated successfully',
  HABIT_DELETED: 'Habit deleted successfully',
  DAILY_LOG_UPDATED: 'Daily log updated successfully',
  WORKOUT_LOGGED: 'Workout logged successfully',
};
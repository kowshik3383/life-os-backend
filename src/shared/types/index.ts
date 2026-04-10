// API Response Types
export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: ApiError;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, string[]>;
}

// JWT Types
export interface JwtPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}

export interface AuthRequest {
  user?: {
    userId: string;
    email: string;
  };
}

// Pagination Types
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Daily Log Types
export interface DailyScore {
  moodScore: number;
  taskCompletionRate: number;
  habitCompletionRate: number;
  waterIntakeScore: number;
  sleepScore: number;
  workoutScore: number;
  totalScore: number;
}

// Weekly Summary Types
export interface WeeklySummary {
  weekStart: Date;
  weekEnd: Date;
  averageMood: number;
  averageSleep: number;
  totalWaterIntake: number;
  completedTasks: number;
  completedHabits: number;
  workouts: number;
  averageDailyScore: number;
  insights: string[];
}

// Workout Types
export interface WorkoutPlan {
  exercises: {
    exerciseId: string;
    name: string;
    sets?: number;
    reps?: number;
    duration?: number;
    weight?: number;
  }[];
  totalDuration: number;
  estimatedCalories: number;
}

// Environment Types
export interface EnvConfig {
  NODE_ENV: 'development' | 'production' | 'test';
  PORT: number;
  DATABASE_URL: string;
  JWT_SECRET: string;
  JWT_REFRESH_SECRET: string;
  JWT_EXPIRES_IN: string;
  JWT_REFRESH_EXPIRES_IN: string;
  BCRYPT_ROUNDS: number;
  RATE_LIMIT_WINDOW_MS: number;
  RATE_LIMIT_MAX_REQUESTS: number;
}
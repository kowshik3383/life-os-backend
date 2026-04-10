export interface UserProfileInput {
  firstName?: string;
  lastName?: string;
}

export interface UserResponse {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserStats {
  totalTasks: number;
  completedTasks: number;
  totalHabits: number;
  totalWorkouts: number;
  currentStreak: number;
  longestStreak: number;
  averageDailyScore: number;
  daysTracked: number;
}
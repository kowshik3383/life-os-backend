export interface HabitInput {
  name: string;
  description?: string;
  frequency: number; // times per week
}

export interface HabitUpdateInput {
  name?: string;
  description?: string;
  frequency?: number;
}

export interface HabitLogInput {
  habitId: string;
  notes?: string;
}

export interface HabitResponse {
  id: string;
  name: string;
  description: string | null;
  frequency: number;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface HabitLogResponse {
  id: string;
  habitId: string;
  completedAt: Date;
  notes: string | null;
  dailyLogId: string | null;
}
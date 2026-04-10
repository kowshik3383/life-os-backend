// Mood enum values (matching Prisma schema)
export type Mood = 'VERY_UNHAPPY' | 'UNHAPPY' | 'NEUTRAL' | 'HAPPY' | 'VERY_HAPPY';

export interface DailyLogInput {
  mood?: Mood;
  notes?: string;
  waterIntake?: number;
  sleepHours?: number;
}

export interface WaterIntakeInput {
  waterIntake: number;
}

export interface MoodInput {
  mood: Mood;
}

export interface NotesInput {
  notes: string;
}

export interface DailyLogResponse {
  id: string;
  userId: string;
  date: Date;
  mood: Mood | null;
  notes: string | null;
  waterIntake: number;
  sleepHours: number | null;
  score: number | null;
  taskLogs: Array<{
    id: string;
    taskId: string;
    completedAt: Date;
    notes: string | null;
  }>;
  habitLogs: Array<{
    id: string;
    habitId: string;
    completedAt: Date;
    notes: string | null;
  }>;
  workoutLogs: Array<{
    id: string;
    exerciseId: string;
    sets: number | null;
    reps: number | null;
    duration: number | null;
    weight: number | null;
    calories: number | null;
    completedAt: Date;
    notes: string | null;
  }>;
  createdAt: Date;
  updatedAt: Date;
}
// Difficulty enum values
export type Difficulty = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

// Muscle group enum values
export type MuscleGroup =
  | 'CHEST'
  | 'BACK'
  | 'SHOULDERS'
  | 'BICEPS'
  | 'TRICEPS'
  | 'FOREARMS'
  | 'CORE'
  | 'QUADS'
  | 'HAMSTRINGS'
  | 'GLUTES'
  | 'CALVES'
  | 'CARDIO'
  | 'FULL_BODY';

export interface ExerciseInput {
  name: string;
  description?: string;
  difficulty: Difficulty;
  muscleGroups: MuscleGroup[];
  duration?: number;
  calories?: number;
}

export interface WorkoutLogInput {
  exerciseId: string;
  sets?: number;
  reps?: number;
  duration?: number;
  weight?: number;
  calories?: number;
  notes?: string;
}

export interface WorkoutGenerateInput {
  difficulty?: Difficulty;
  duration?: number; // Target duration in minutes
  muscleGroups?: MuscleGroup[];
}

export interface ExerciseResponse {
  id: string;
  name: string;
  description: string | null;
  difficulty: Difficulty;
  muscleGroups: MuscleGroup[];
  duration: number | null;
  calories: number | null;
  isTemplate: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkoutPlan {
  exercises: Array<{
    exerciseId: string;
    name: string;
    sets?: number;
    reps?: number;
    duration?: number;
  }>;
  totalDuration: number;
  estimatedCalories: number;
}

export interface WorkoutLogResponse {
  id: string;
  exerciseId: string;
  sets: number | null;
  reps: number | null;
  duration: number | null;
  weight: number | null;
  calories: number | null;
  completedAt: Date;
  notes: string | null;
  exercise: ExerciseResponse;
}
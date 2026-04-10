import prisma from '@shared/lib/prisma';
import { getStartOfDay, getEndOfDay } from '@shared/utils/dateUtils';
import type {
  Difficulty,
  MuscleGroup,
  ExerciseInput,
  WorkoutLogInput,
  WorkoutGenerateInput,
  ExerciseResponse,
  WorkoutPlan,
  WorkoutLogResponse,
} from './fitness.types';
import { AppError } from '@middlewares/errorHandler';
import { ERROR_CODES } from '@shared/constants';

/**
 * Get all exercises with optional filters
 */
export async function getExercises(filters?: {
  difficulty?: Difficulty;
  muscleGroups?: MuscleGroup[];
  isTemplate?: boolean;
}): Promise<ExerciseResponse[]> {
  const where: Record<string, unknown> = {};

  if (filters) {
    if (filters.difficulty) {
      where.difficulty = filters.difficulty;
    }
    if (filters.isTemplate !== undefined) {
      where.isTemplate = filters.isTemplate;
    }
  }

  const exercises = await prisma.exercise.findMany({
    where,
    orderBy: { name: 'asc' },
  });

  // Filter by muscle groups if provided (Prisma doesn't support array contains well)
  let filteredExercises = exercises;
  if (filters?.muscleGroups && filters.muscleGroups.length > 0) {
    filteredExercises = exercises.filter((exercise: { muscleGroups: string[] }) =>
      filters.muscleGroups!.some((mg) => exercise.muscleGroups.includes(mg))
    );
  }

  return filteredExercises as ExerciseResponse[];
}

/**
 * Get exercise by ID
 */
export async function getExerciseById(id: string): Promise<ExerciseResponse | null> {
  const exercise = await prisma.exercise.findUnique({
    where: { id },
  });

  return exercise as ExerciseResponse | null;
}

/**
 * Generate a workout plan based on user preferences
 */
export async function generateWorkout(
  params: WorkoutGenerateInput
): Promise<WorkoutPlan> {
  const { difficulty = 'BEGINNER', duration = 30, muscleGroups } = params;

  // Get exercises matching criteria
  const where: Record<string, unknown> = {
    difficulty,
    isTemplate: true,
  };

  const allExercises = await prisma.exercise.findMany({
    where,
  });

  // Filter by muscle groups if provided
  let availableExercises = allExercises;
  if (muscleGroups && muscleGroups.length > 0) {
    availableExercises = allExercises.filter((exercise: { muscleGroups: string[] }) =>
      muscleGroups.some((mg) => exercise.muscleGroups.includes(mg))
    );
  }

  if (availableExercises.length === 0) {
    throw new AppError(
      ERROR_CODES.NOT_FOUND,
      'No exercises found matching the criteria',
      404
    );
  }

  // Generate workout plan
  const workoutPlan: WorkoutPlan = {
    exercises: [],
    totalDuration: 0,
    estimatedCalories: 0,
  };

  // Select exercises to fill the duration
  let remainingTime = duration;
  const selectedExercises = [...availableExercises];

  // Shuffle array for variety
  for (let i = selectedExercises.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [selectedExercises[i], selectedExercises[j]] = [selectedExercises[j], selectedExercises[i]];
  }

  for (const exercise of selectedExercises) {
    if (remainingTime <= 0) break;

    const exerciseDuration = exercise.duration || 5; // Default 5 minutes per exercise

    if (exerciseDuration <= remainingTime) {
      // Determine sets and reps based on exercise type
      let sets = 3;
      let reps = 12;

      // Cardio exercises use duration instead of sets/reps
      if (exercise.muscleGroups.includes('CARDIO')) {
        sets = 1;
        reps = 1;
      }

      workoutPlan.exercises.push({
        exerciseId: exercise.id,
        name: exercise.name,
        sets,
        reps,
        duration: exerciseDuration,
      });

      workoutPlan.estimatedCalories += exercise.calories || Math.round(exerciseDuration * 5);
      workoutPlan.totalDuration += exerciseDuration;
      remainingTime -= exerciseDuration;
    }
  }

  return workoutPlan;
}

/**
 * Log a completed workout
 */
export async function logWorkout(
  userId: string,
  data: WorkoutLogInput,
  date: Date = new Date()
): Promise<WorkoutLogResponse> {
  const { exerciseId, sets, reps, duration, weight, calories, notes } = data;

  // Verify exercise exists
  const exercise = await prisma.exercise.findUnique({
    where: { id: exerciseId },
  });

  if (!exercise) {
    throw new AppError(
      ERROR_CODES.NOT_FOUND,
      'Exercise not found',
      404
    );
  }

  // Get or create daily log
  const startOfDay = getStartOfDay(date);

  let dailyLog = await prisma.dailyLog.findFirst({
    where: {
      userId,
      date: {
        gte: startOfDay,
        lt: getEndOfDay(date),
      },
    },
  });

  if (!dailyLog) {
    dailyLog = await prisma.dailyLog.create({
      data: {
        userId,
        date: startOfDay,
        mood: null,
        notes: null,
        waterIntake: 0,
        sleepHours: null,
        score: null,
      },
    });
  }

  // Create workout log
  const workoutLog = await prisma.workoutLog.create({
    data: {
      exerciseId,
      dailyLogId: dailyLog.id,
      sets,
      reps,
      duration,
      weight,
      calories,
      notes,
    },
    include: {
      exercise: true,
    },
  });

  return workoutLog as WorkoutLogResponse;
}

/**
 * Get workout logs for a date range
 */
export async function getWorkoutLogs(
  userId: string,
  startDate: Date,
  endDate: Date
): Promise<WorkoutLogResponse[]> {
  const startOfDay = getStartOfDay(startDate);
  const endOfDay = getEndOfDay(endDate);

  // Get daily logs for the date range
  const dailyLogs = await prisma.dailyLog.findMany({
    where: {
      userId,
      date: {
        gte: startOfDay,
        lte: endOfDay,
      },
    },
    select: { id: true },
  });

  const dailyLogIds = dailyLogs.map((log: { id: string }) => log.id);

  if (dailyLogIds.length === 0) {
    return [];
  }

  // Get workout logs
  const workoutLogs = await prisma.workoutLog.findMany({
    where: {
      dailyLogId: {
        in: dailyLogIds,
      },
    },
    include: {
      exercise: true,
    },
    orderBy: {
      completedAt: 'desc',
    },
  });

  return workoutLogs as WorkoutLogResponse[];
}

/**
 * Get today's workout logs
 */
export async function getTodayWorkouts(
  userId: string
): Promise<WorkoutLogResponse[]> {
  return getWorkoutLogs(userId, new Date(), new Date());
}

/**
 * Delete a workout log
 */
export async function deleteWorkoutLog(
  userId: string,
  workoutLogId: string
): Promise<void> {
  // Verify the workout log belongs to the user
  const workoutLog = await prisma.workoutLog.findUnique({
    where: { id: workoutLogId },
    include: {
      dailyLog: true,
    },
  });

  if (!workoutLog) {
    throw new AppError(
      ERROR_CODES.NOT_FOUND,
      'Workout log not found',
      404
    );
  }

  if (workoutLog.dailyLog.userId !== userId) {
    throw new AppError(
      ERROR_CODES.NOT_FOUND,
      'Workout log not found',
      404
    );
  }

  // Delete the workout log
  await prisma.workoutLog.delete({
    where: { id: workoutLogId },
  });
}
import type { Request, Response, NextFunction } from 'express';
import {
  getExercises,
  getExerciseById,
  generateWorkout,
  logWorkout,
  getWorkoutLogs,
  getTodayWorkouts,
  deleteWorkoutLog,
} from './fitness.service';
import type { ApiResponse, AuthRequest } from '@shared/types';
import type { Difficulty, MuscleGroup, WorkoutLogInput } from './fitness.types';

/**
 * Get all exercises
 * GET /fitness/exercises?difficulty=BEGINNER&muscleGroups=CHEST,BACK
 */
export async function listExercises(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { difficulty, muscleGroups } = req.query;

    const filters: {
      difficulty?: Difficulty;
      muscleGroups?: MuscleGroup[];
      isTemplate?: boolean;
    } = {
      isTemplate: true,
    };

    if (difficulty) {
      filters.difficulty = difficulty as Difficulty;
    }

    if (muscleGroups) {
      filters.muscleGroups = (muscleGroups as string).split(',') as MuscleGroup[];
    }

    const exercises = await getExercises(filters);

    const response: ApiResponse<typeof exercises> = {
      success: true,
      data: exercises,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Get exercise by ID
 * GET /fitness/exercises/:id
 */
export async function getExercise(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    const exercise = await getExerciseById(id);

    if (!exercise) {
      const response: ApiResponse = {
        success: false,
        message: 'Exercise not found',
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse<typeof exercise> = {
      success: true,
      data: exercise,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Generate a workout plan
 * POST /fitness/workout/generate
 */
export async function generateWorkoutPlan(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { difficulty, duration, muscleGroups } = req.body;

    const workoutPlan = await generateWorkout({
      difficulty: difficulty as Difficulty | undefined,
      duration,
      muscleGroups: muscleGroups as MuscleGroup[] | undefined,
    });

    const response: ApiResponse<typeof workoutPlan> = {
      success: true,
      data: workoutPlan,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Log a completed workout
 * POST /fitness/workout/complete
 */
export async function completeWorkout(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const { exerciseId, sets, reps, duration, weight, calories, notes } = req.body;

    const workoutLogInput: WorkoutLogInput = {
      exerciseId,
      sets,
      reps,
      duration,
      weight,
      calories,
      notes,
    };

    const workoutLog = await logWorkout(userId, workoutLogInput);

    const response: ApiResponse<typeof workoutLog> = {
      success: true,
      message: 'Workout logged successfully',
      data: workoutLog,
    };

    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Get workout logs for a date range
 * GET /fitness/workouts?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
 */
export async function listWorkouts(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const { startDate, endDate } = req.query;

    const start = startDate ? new Date(startDate as string) : new Date();
    const end = endDate ? new Date(endDate as string) : new Date();

    const workouts = await getWorkoutLogs(userId, start, end);

    const response: ApiResponse<typeof workouts> = {
      success: true,
      data: workouts,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Get today's workouts
 * GET /fitness/workouts/today
 */
export async function getTodayWorkoutsController(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;

    const workouts = await getTodayWorkouts(userId);

    const response: ApiResponse<typeof workouts> = {
      success: true,
      data: workouts,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Delete a workout log
 * DELETE /fitness/workouts/:id
 */
export async function removeWorkout(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    await deleteWorkoutLog(userId, id);

    const response: ApiResponse = {
      success: true,
      message: 'Workout log deleted successfully',
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}
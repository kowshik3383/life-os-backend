import type { Request, Response, NextFunction } from 'express';
import {
  createHabit,
  getHabits,
  getHabitById,
  updateHabit,
  deleteHabit,
  completeHabit,
  getTodayHabitLogs,
  getHabitStreak,
} from './habit.service';
import type { ApiResponse, AuthRequest } from '@shared/types';
import type { HabitLogInput } from './habit.types';

/**
 * Create a new habit
 * POST /habits
 */
export async function createHabitController(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const habitData = req.body;

    const habit = await createHabit(userId, habitData);

    const response: ApiResponse<typeof habit> = {
      success: true,
      message: 'Habit created successfully',
      data: habit,
    };

    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Get all habits for the user
 * GET /habits
 */
export async function listHabits(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;

    const habits = await getHabits(userId);

    const response: ApiResponse<typeof habits> = {
      success: true,
      data: habits,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Get habit by ID
 * GET /habits/:id
 */
export async function getHabit(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    const habit = await getHabitById(id, userId);

    if (!habit) {
      const response: ApiResponse = {
        success: false,
        message: 'Habit not found',
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse<typeof habit> = {
      success: true,
      data: habit,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Update a habit
 * PATCH /habits/:id
 */
export async function updateHabitController(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const updateData = req.body;

    const habit = await updateHabit(id, userId, updateData);

    const response: ApiResponse<typeof habit> = {
      success: true,
      message: 'Habit updated successfully',
      data: habit,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Delete a habit
 * DELETE /habits/:id
 */
export async function deleteHabitController(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    await deleteHabit(id, userId);

    const response: ApiResponse = {
      success: true,
      message: 'Habit deleted successfully',
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Log habit completion
 * POST /habit-log/complete
 */
export async function completeHabitController(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const { habitId, notes } = req.body as HabitLogInput;

    if (!habitId) {
      const response: ApiResponse = {
        success: false,
        message: 'Habit ID is required',
      };
      res.status(400).json(response);
      return;
    }

    const habitLog = await completeHabit(userId, { habitId, notes });

    const response: ApiResponse<typeof habitLog> = {
      success: true,
      message: 'Habit completed successfully',
      data: habitLog,
    };

    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Get today's habit logs
 * GET /habit-log/today
 */
export async function getTodayHabitLogsController(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;

    const habitLogs = await getTodayHabitLogs(userId);

    const response: ApiResponse<typeof habitLogs> = {
      success: true,
      data: habitLogs,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Get habit streak
 * GET /habits/:id/streak
 */
export async function getHabitStreakController(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    const streak = await getHabitStreak(id);

    const response: ApiResponse<typeof streak> = {
      success: true,
      data: streak,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}
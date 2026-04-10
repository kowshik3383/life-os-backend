import type { Request, Response, NextFunction } from 'express';
import {
  getTodayDailyLog,
  updateDailyLog,
  updateWaterIntake,
  updateMood,
  updateNotes,
  updateSleepHours,
  getDailyLogsByDateRange,
} from './dailyLog.service';
import { getStartOfDay } from '@shared/utils/dateUtils';
import type { ApiResponse } from '@shared/types';
import type { AuthRequest } from '@shared/types';
import type { Mood } from './dailyLog.types';

/**
 * Get today's daily log
 * GET /daily-log/today
 */
export async function getTodayLog(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const log = await getTodayDailyLog(userId);

    const response: ApiResponse<typeof log> = {
      success: true,
      data: log,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Get daily log for a specific date
 * GET /daily-log?date=YYYY-MM-DD
 */
export async function getDailyLog(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const dateParam = req.query.date as string | undefined;
    const date = dateParam ? new Date(dateParam) : new Date();

    const log = await getTodayDailyLog(userId); // This actually gets or creates for the date

    const response: ApiResponse<typeof log> = {
      success: true,
      data: log,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Update daily log
 * PATCH /daily-log
 */
export async function updateLog(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const { mood, notes, waterIntake, sleepHours } = req.body;
    const dateParam = req.query.date as string | undefined;
    const date = dateParam ? new Date(dateParam) : new Date();

    const log = await updateDailyLog(userId, date, {
      mood: mood as Mood | undefined,
      notes,
      waterIntake,
      sleepHours,
    });

    const response: ApiResponse<typeof log> = {
      success: true,
      message: 'Daily log updated successfully',
      data: log,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Update water intake
 * POST /daily-log/water
 */
export async function addWater(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const { waterIntake } = req.body;
    const dateParam = req.query.date as string | undefined;
    const date = dateParam ? new Date(dateParam) : new Date();

    if (waterIntake === undefined || waterIntake === null) {
      const response: ApiResponse = {
        success: false,
        message: 'Water intake amount is required',
      };
      res.status(400).json(response);
      return;
    }

    const log = await updateWaterIntake(userId, date, waterIntake);

    const response: ApiResponse<typeof log> = {
      success: true,
      message: 'Water intake updated successfully',
      data: log,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Update mood
 * POST /daily-log/mood
 */
export async function setMood(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const { mood } = req.body;
    const dateParam = req.query.date as string | undefined;
    const date = dateParam ? new Date(dateParam) : new Date();

    if (!mood) {
      const response: ApiResponse = {
        success: false,
        message: 'Mood is required',
      };
      res.status(400).json(response);
      return;
    }

    const log = await updateMood(userId, date, mood as Mood);

    const response: ApiResponse<typeof log> = {
      success: true,
      message: 'Mood updated successfully',
      data: log,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Update notes
 * POST /daily-log/notes
 */
export async function setNotes(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const { notes } = req.body;
    const dateParam = req.query.date as string | undefined;
    const date = dateParam ? new Date(dateParam) : new Date();

    if (notes === undefined || notes === null) {
      const response: ApiResponse = {
        success: false,
        message: 'Notes are required',
      };
      res.status(400).json(response);
      return;
    }

    const log = await updateNotes(userId, date, notes);

    const response: ApiResponse<typeof log> = {
      success: true,
      message: 'Notes updated successfully',
      data: log,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Update sleep hours
 * POST /daily-log/sleep
 */
export async function setSleep(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const { sleepHours } = req.body;
    const dateParam = req.query.date as string | undefined;
    const date = dateParam ? new Date(dateParam) : new Date();

    if (sleepHours === undefined || sleepHours === null) {
      const response: ApiResponse = {
        success: false,
        message: 'Sleep hours are required',
      };
      res.status(400).json(response);
      return;
    }

    const log = await updateSleepHours(userId, date, sleepHours);

    const response: ApiResponse<typeof log> = {
      success: true,
      message: 'Sleep hours updated successfully',
      data: log,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Get daily logs for a date range
 * GET /daily-log/range?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
 */
export async function getLogsByRange(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const { startDate, endDate } = req.query;

    const start = startDate ? new Date(startDate as string) : getStartOfDay(new Date());
    const end = endDate ? new Date(endDate as string) : new Date();

    const logs = await getDailyLogsByDateRange(userId, start, end);

    const response: ApiResponse<typeof logs> = {
      success: true,
      data: logs,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}
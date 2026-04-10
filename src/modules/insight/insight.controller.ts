import type { Request, Response, NextFunction } from 'express';
import {
  calculateDailyScoreForDate,
  getWeeklySummary,
  getImprovementSuggestions,
  getHabitStreaks,
} from './insight.service';
import type { ApiResponse, AuthRequest } from '@shared/types';

/**
 * Get daily score
 * GET /insights/score?date=YYYY-MM-DD
 */
export async function getDailyScore(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const dateParam = req.query.date as string | undefined;
    const date = dateParam ? new Date(dateParam) : new Date();

    const score = await calculateDailyScoreForDate(userId, date);

    if (!score) {
      const response: ApiResponse = {
        success: false,
        message: 'No data available for this date. Start tracking to see your score.',
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse<typeof score> = {
      success: true,
      data: score,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Get weekly summary
 * GET /insights/weekly?referenceDate=YYYY-MM-DD
 */
export async function getWeeklySummaryController(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const dateParam = req.query.referenceDate as string | undefined;
    const referenceDate = dateParam ? new Date(dateParam) : new Date();

    const summary = await getWeeklySummary(userId, referenceDate);

    if (!summary) {
      const response: ApiResponse = {
        success: false,
        message: 'No data available for this week. Start tracking to see your summary.',
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse<typeof summary> = {
      success: true,
      data: summary,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Get improvement suggestions
 * GET /insights/suggestions?days=7
 */
export async function getSuggestions(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const daysParam = req.query.days as string | undefined;
    const days = daysParam ? parseInt(daysParam, 10) : 7;

    const suggestions = await getImprovementSuggestions(userId, days);

    const response: ApiResponse<typeof suggestions> = {
      success: true,
      data: suggestions,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Get habit streaks
 * GET /insights/streaks
 */
export async function getHabitStreaksController(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;

    const streaks = await getHabitStreaks(userId);

    const response: ApiResponse<typeof streaks> = {
      success: true,
      data: streaks,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}
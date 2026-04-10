import prisma from '@shared/lib/prisma';
import { getStartOfDay, getEndOfDay, formatDateToString } from '@shared/utils/dateUtils';
import { calculateDailyScore } from '@shared/utils/scoringUtils';
import type { Mood, DailyLogInput, DailyLogResponse } from './dailyLog.types';
import { AppError } from '@middlewares/errorHandler';
import { ERROR_CODES, SUCCESS_MESSAGES } from '@shared/constants';

/**
 * Get or create a daily log for a user for a specific date
 * This is the core function for the DailyLog module
 */
export async function getOrCreateDailyLog(
  userId: string,
  date: Date = new Date()
): Promise<DailyLogResponse> {
  const startOfDay = getStartOfDay(date);
  const endOfDay = getEndOfDay(date);

  // Try to find existing daily log
  const existingLog = await prisma.dailyLog.findFirst({
    where: {
      userId,
      date: {
        gte: startOfDay,
        lt: endOfDay,
      },
    },
    include: {
      taskLogs: true,
      habitLogs: true,
      workoutLogs: true,
    },
  });

  if (existingLog) {
    return existingLog as DailyLogResponse;
  }

  // Create new daily log
  const newLog = await prisma.dailyLog.create({
    data: {
      userId,
      date: startOfDay,
      mood: null,
      notes: null,
      waterIntake: 0,
      sleepHours: null,
      score: null,
    },
    include: {
      taskLogs: true,
      habitLogs: true,
      workoutLogs: true,
    },
  });

  return newLog as DailyLogResponse;
}

/**
 * Update daily log with multiple fields
 */
export async function updateDailyLog(
  userId: string,
  date: Date,
  data: DailyLogInput
): Promise<DailyLogResponse> {
  const startOfDay = getStartOfDay(date);

  // Find or create the daily log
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

  // Update the daily log
  const updatedLog = await prisma.dailyLog.update({
    where: { id: dailyLog.id },
    data,
    include: {
      taskLogs: true,
      habitLogs: true,
      workoutLogs: true,
    },
  });

  // Recalculate score
  const score = await calculateDailyLogScore(userId, date);
  
  if (score !== null) {
    await prisma.dailyLog.update({
      where: { id: updatedLog.id },
      data: { score },
    });
  }

  return { ...updatedLog, score } as DailyLogResponse;
}

/**
 * Update water intake
 */
export async function updateWaterIntake(
  userId: string,
  date: Date,
  waterIntake: number
): Promise<DailyLogResponse> {
  if (waterIntake < 0) {
    throw new AppError(
      ERROR_CODES.VALIDATION_ERROR,
      'Water intake cannot be negative',
      400
    );
  }

  return updateDailyLog(userId, date, { waterIntake });
}

/**
 * Update mood
 */
export async function updateMood(
  userId: string,
  date: Date,
  mood: Mood
): Promise<DailyLogResponse> {
  return updateDailyLog(userId, date, { mood });
}

/**
 * Update notes
 */
export async function updateNotes(
  userId: string,
  date: Date,
  notes: string
): Promise<DailyLogResponse> {
  return updateDailyLog(userId, date, { notes });
}

/**
 * Update sleep hours
 */
export async function updateSleepHours(
  userId: string,
  date: Date,
  sleepHours: number
): Promise<DailyLogResponse> {
  if (sleepHours < 0 || sleepHours > 24) {
    throw new AppError(
      ERROR_CODES.VALIDATION_ERROR,
      'Sleep hours must be between 0 and 24',
      400
    );
  }

  return updateDailyLog(userId, date, { sleepHours });
}

/**
 * Calculate daily log score based on all activities
 */
async function calculateDailyLogScore(
  userId: string,
  date: Date
): Promise<number | null> {
  const startOfDay = getStartOfDay(date);
  const endOfDay = getEndOfDay(date);

  // Get daily log
  const dailyLog = await prisma.dailyLog.findFirst({
    where: {
      userId,
      date: {
        gte: startOfDay,
        lt: endOfDay,
      },
    },
  });

  if (!dailyLog) return null;

  // Get completed tasks for the day
  const completedTasks = await prisma.taskLog.count({
    where: {
      dailyLogId: dailyLog.id,
    },
  });

  // Get user's tasks (to calculate completion rate)
  const totalTasks = await prisma.task.count({
    where: {
      userId,
      completed: false,
      OR: [
        { dueDate: null },
        {
          dueDate: {
            gte: startOfDay,
            lt: endOfDay,
          },
        },
      ],
    },
  });

  // Get completed habits for the day
  const completedHabits = await prisma.habitLog.count({
    where: {
      dailyLogId: dailyLog.id,
    },
  });

  // Get user's habits
  const totalHabits = await prisma.habit.count({
    where: {
      userId,
    },
  });

  // Check if user worked out
  const hasWorkout = await prisma.workoutLog.count({
    where: {
      dailyLogId: dailyLog.id,
    },
  }) > 0;

  // Calculate score
  const scoreData = calculateDailyScore({
    moodValue: dailyLog.mood !== null ? getMoodValue(dailyLog.mood) : null,
    completedTasks,
    totalTasks,
    completedHabits,
    totalHabits,
    waterIntakeMl: dailyLog.waterIntake,
    sleepHours: dailyLog.sleepHours,
    hasWorkout,
  });

  return scoreData.totalScore;
}

/**
 * Get mood enum value as number
 */
function getMoodValue(mood: Mood): number {
  const moodMap: Record<Mood, number> = {
    VERY_UNHAPPY: 0,
    UNHAPPY: 1,
    NEUTRAL: 2,
    HAPPY: 3,
    VERY_HAPPY: 4,
  };
  return moodMap[mood];
}

/**
 * Get daily logs for a date range
 */
export async function getDailyLogsByDateRange(
  userId: string,
  startDate: Date,
  endDate: Date
): Promise<DailyLogResponse[]> {
  const logs = await prisma.dailyLog.findMany({
    where: {
      userId,
      date: {
        gte: getStartOfDay(startDate),
        lte: getEndOfDay(endDate),
      },
    },
    include: {
      taskLogs: true,
      habitLogs: true,
      workoutLogs: true,
    },
    orderBy: {
      date: 'desc',
    },
  });

  return logs as DailyLogResponse[];
}

/**
 * Get today's daily log
 */
export async function getTodayDailyLog(
  userId: string
): Promise<DailyLogResponse | null> {
  return getOrCreateDailyLog(userId, new Date());
}

/**
 * Delete a daily log (soft delete by clearing data)
 */
export async function clearDailyLog(
  userId: string,
  date: Date
): Promise<void> {
  const startOfDay = getStartOfDay(date);

  const dailyLog = await prisma.dailyLog.findFirst({
    where: {
      userId,
      date: {
        gte: startOfDay,
        lt: getEndOfDay(date),
      },
    },
  });

  if (dailyLog) {
    await prisma.dailyLog.update({
      where: { id: dailyLog.id },
      data: {
        mood: null,
        notes: null,
        waterIntake: 0,
        sleepHours: null,
        score: null,
      },
    });
  }
}
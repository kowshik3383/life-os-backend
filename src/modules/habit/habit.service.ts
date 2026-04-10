import prisma from '@shared/lib/prisma';
import { getStartOfDay, getEndOfDay } from '@shared/utils/dateUtils';
import type { HabitInput, HabitUpdateInput, HabitLogInput } from './habit.types';
import { AppError } from '@middlewares/errorHandler';
import { ERROR_CODES } from '@shared/constants';

/**
 * Create a new habit
 */
export async function createHabit(
  userId: string,
  data: HabitInput
): Promise<HabitInput & { id: string; createdAt: Date; updatedAt: Date }> {
  const { name, description, frequency } = data;

  const habit = await prisma.habit.create({
    data: {
      name,
      description,
      frequency,
      userId,
    },
  });

  return habit;
}

/**
 * Get all habits for a user
 */
export async function getHabits(
  userId: string
): Promise<Array<HabitInput & { id: string; createdAt: Date; updatedAt: Date }>> {
  const habits = await prisma.habit.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });

  return habits;
}

/**
 * Get habit by ID
 */
export async function getHabitById(
  habitId: string,
  userId: string
): Promise<(HabitInput & { id: string; createdAt: Date; updatedAt: Date }) | null> {
  const habit = await prisma.habit.findUnique({
    where: { id: habitId },
  });

  if (!habit || habit.userId !== userId) {
    return null;
  }

  return habit;
}

/**
 * Update a habit
 */
export async function updateHabit(
  habitId: string,
  userId: string,
  data: HabitUpdateInput
): Promise<HabitInput & { id: string; createdAt: Date; updatedAt: Date } | null> {
  // Verify habit belongs to user
  const existingHabit = await prisma.habit.findUnique({
    where: { id: habitId },
  });

  if (!existingHabit || existingHabit.userId !== userId) {
    throw new AppError(
      ERROR_CODES.NOT_FOUND,
      'Habit not found',
      404
    );
  }

  const updatedHabit = await prisma.habit.update({
    where: { id: habitId },
    data,
  });

  return updatedHabit;
}

/**
 * Delete a habit
 */
export async function deleteHabit(
  habitId: string,
  userId: string
): Promise<void> {
  // Verify habit belongs to user
  const existingHabit = await prisma.habit.findUnique({
    where: { id: habitId },
  });

  if (!existingHabit || existingHabit.userId !== userId) {
    throw new AppError(
      ERROR_CODES.NOT_FOUND,
      'Habit not found',
      404
    );
  }

  await prisma.habit.delete({
    where: { id: habitId },
  });
}

/**
 * Log habit completion
 */
export async function completeHabit(
  userId: string,
  data: HabitLogInput,
  date: Date = new Date()
): Promise<HabitLogInput & { id: string; completedAt: Date; dailyLogId: string | null }> {
  const { habitId, notes } = data;

  // Verify habit exists and belongs to user
  const habit = await prisma.habit.findUnique({
    where: { id: habitId },
  });

  if (!habit) {
    throw new AppError(
      ERROR_CODES.NOT_FOUND,
      'Habit not found',
      404
    );
  }

  if (habit.userId !== userId) {
    throw new AppError(
      ERROR_CODES.NOT_FOUND,
      'Habit not found',
      404
    );
  }

  // Check if habit was already completed today
  const startOfDay = getStartOfDay(date);
  const endOfDay = getEndOfDay(date);

  const existingLog = await prisma.habitLog.findFirst({
    where: {
      habitId,
      completedAt: {
        gte: startOfDay,
        lt: endOfDay,
      },
    },
  });

  if (existingLog) {
    throw new AppError(
      ERROR_CODES.ALREADY_COMPLETED,
      'Habit already completed for today',
      400
    );
  }

  // Get or create daily log
  let dailyLog = await prisma.dailyLog.findFirst({
    where: {
      userId,
      date: {
        gte: startOfDay,
        lt: endOfDay,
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

  // Create habit log
  const habitLog = await prisma.habitLog.create({
    data: {
      habitId,
      dailyLogId: dailyLog.id,
      notes,
    },
  });

  return habitLog;
}

/**
 * Get habit logs for a date range
 */
export async function getHabitLogs(
  userId: string,
  startDate: Date,
  endDate: Date
): Promise<Array<HabitLogInput & { id: string; completedAt: Date; dailyLogId: string | null; habit: { name: string } }>> {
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

  // Get habit logs
  const habitLogs = await prisma.habitLog.findMany({
    where: {
      dailyLogId: {
        in: dailyLogIds,
      },
    },
    include: {
      habit: {
        select: { name: true },
      },
    },
    orderBy: {
      completedAt: 'desc',
    },
  });

  return habitLogs;
}

/**
 * Get today's habit logs
 */
export async function getTodayHabitLogs(
  userId: string
): Promise<Array<HabitLogInput & { id: string; completedAt: Date; dailyLogId: string | null; habit: { name: string } }>> {
  return getHabitLogs(userId, new Date(), new Date());
}

/**
 * Get habit completion streak
 */
export async function getHabitStreak(
  habitId: string
): Promise<{ currentStreak: number; longestStreak: number }> {
  // Get all logs for this habit, ordered by date descending
  const logs = await prisma.habitLog.findMany({
    where: { habitId },
    orderBy: { completedAt: 'desc' },
  });

  if (logs.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;

  // Calculate current streak
  const today = getStartOfDay(new Date());
  let currentDate = today;

  for (const log of logs) {
    const logDate = getStartOfDay(log.completedAt);
    const diffDays = Math.round((currentDate.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays <= 1) {
      currentStreak++;
      currentDate = logDate;
    } else {
      break;
    }
  }

  // Calculate longest streak
  tempStreak = 0;
  let prevDate: Date | null = null;

  for (const log of logs) {
    const logDate = getStartOfDay(log.completedAt);

    if (prevDate === null) {
      tempStreak = 1;
    } else {
      const diffDays = Math.round((prevDate.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays <= 1) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }
    prevDate = logDate;
  }
  longestStreak = Math.max(longestStreak, tempStreak);

  return { currentStreak, longestStreak };
}
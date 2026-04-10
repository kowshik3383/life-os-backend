import prisma from '@shared/lib/prisma';
import { getStartOfDay, getEndOfDay } from '@shared/utils/dateUtils';
import type { UserProfileInput, UserResponse, UserStats } from './user.types';
import { AppError } from '@middlewares/errorHandler';
import { ERROR_CODES } from '@shared/constants';

/**
 * Get user profile by ID
 */
export async function getUserProfile(userId: string): Promise<UserResponse | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return user as UserResponse | null;
}

/**
 * Update user profile
 */
export async function updateUserProfile(
  userId: string,
  data: UserProfileInput
): Promise<UserResponse> {
  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data,
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return updatedUser as UserResponse;
}

/**
 * Delete user account
 */
export async function deleteUserAccount(userId: string): Promise<void> {
  await prisma.user.delete({
    where: { id: userId },
  });
}

/**
 * Get user statistics
 */
export async function getUserStats(userId: string): Promise<UserStats> {
  // Get total tasks
  const totalTasks = await prisma.task.count({
    where: { userId },
  });

  // Get completed tasks
  const completedTasks = await prisma.task.count({
    where: { userId, completed: true },
  });

  // Get total habits
  const totalHabits = await prisma.habit.count({
    where: { userId },
  });

  // Get total workouts
  const totalWorkouts = await prisma.workoutLog.count({
    include: {
      dailyLog: {
        where: { userId },
      },
    },
  });

  // Get days tracked (number of daily logs)
  const daysTracked = await prisma.dailyLog.count({
    where: { userId },
  });

  // Get average daily score
  const dailyLogs = await prisma.dailyLog.findMany({
    where: { userId, score: { not: null } },
    select: { score: true },
  });

  const averageDailyScore = dailyLogs.length > 0
    ? dailyLogs.reduce((sum: number, log: { score: number | null }) => sum + (log.score || 0), 0) / dailyLogs.length
    : 0;

  // Calculate streaks (simplified - based on daily logs)
  const recentLogs = await prisma.dailyLog.findMany({
    where: { userId },
    orderBy: { date: 'desc' },
    take: 365,
  });

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;

  const today = getStartOfDay(new Date());

  // Calculate current streak
  let currentDate = today;
  for (const log of recentLogs) {
    const logDate = getStartOfDay(log.date);
    const diffDays = Math.round((currentDate.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays <= 1) {
      currentStreak++;
      currentDate = logDate;
    } else {
      break;
    }
  }

  // Calculate longest streak
  currentDate = today;
  for (const log of recentLogs) {
    const logDate = getStartOfDay(log.date);
    const diffDays = Math.round((currentDate.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays <= 1) {
      tempStreak++;
      currentDate = logDate;
    } else {
      longestStreak = Math.max(longestStreak, tempStreak);
      tempStreak = 1;
      currentDate = logDate;
    }
  }
  longestStreak = Math.max(longestStreak, tempStreak);

  return {
    totalTasks,
    completedTasks,
    totalHabits,
    totalWorkouts,
    currentStreak,
    longestStreak,
    averageDailyScore: Math.round(averageDailyScore * 100) / 100,
    daysTracked,
  };
}

/**
 * Get user activity summary for the past week
 */
export async function getUserActivitySummary(userId: string): Promise<{
  dailyLogs: number;
  tasksCompleted: number;
  habitsCompleted: number;
  workoutsCompleted: number;
  averageMood: number | null;
  averageSleep: number | null;
  totalWaterIntake: number;
}> {
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const startOfWeek = getStartOfDay(weekAgo);
  const endOfWeek = getEndOfDay(new Date());

  // Get daily logs for the past week
  const dailyLogs = await prisma.dailyLog.findMany({
    where: {
      userId,
      date: {
        gte: startOfWeek,
        lte: endOfWeek,
      },
    },
    include: {
      taskLogs: true,
      habitLogs: true,
      workoutLogs: true,
    },
  });

  let totalMood = 0;
  let moodCount = 0;
  let totalSleep = 0;
  let sleepCount = 0;
  let totalWater = 0;
  let tasksCompleted = 0;
  let habitsCompleted = 0;
  let workoutsCompleted = 0;

  for (const log of dailyLogs) {
    if (log.mood !== null) {
      const moodMap: Record<string, number> = {
        VERY_UNHAPPY: 0,
        UNHAPPY: 1,
        NEUTRAL: 2,
        HAPPY: 3,
        VERY_HAPPY: 4,
      };
      totalMood += moodMap[log.mood] || 0;
      moodCount++;
    }

    if (log.sleepHours !== null) {
      totalSleep += log.sleepHours;
      sleepCount++;
    }

    totalWater += log.waterIntake;
    tasksCompleted += log.taskLogs.length;
    habitsCompleted += log.habitLogs.length;
    workoutsCompleted += log.workoutLogs.length;
  }

  return {
    dailyLogs: dailyLogs.length,
    tasksCompleted,
    habitsCompleted,
    workoutsCompleted,
    averageMood: moodCount > 0 ? Math.round((totalMood / moodCount) * 25) : null,
    averageSleep: sleepCount > 0 ? Math.round(totalSleep / sleepCount * 100) / 100 : null,
    totalWaterIntake: totalWater,
  };
}
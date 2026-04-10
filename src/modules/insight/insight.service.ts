import prisma from '@shared/lib/prisma';
import { getStartOfDay, getEndOfDay, getStartOfWeek, getEndOfWeek } from '@shared/utils/dateUtils';
import { calculateDailyScore, generateInsights } from '@shared/utils/scoringUtils';
import type { DailyScore, WeeklySummary } from '@shared/types';

/**
 * Calculate daily score for a specific date
 */
export async function calculateDailyScoreForDate(
  userId: string,
  date: Date = new Date()
): Promise<DailyScore | null> {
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

  if (!dailyLog) {
    return null;
  }

  // Get completed tasks for the day
  const completedTasks = await prisma.taskLog.count({
    where: {
      dailyLogId: dailyLog.id,
    },
  });

  // Get user's active tasks
  const totalTasks = await prisma.task.count({
    where: {
      userId,
      completed: false,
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

  // Calculate mood value
  const moodValue = dailyLog.mood !== null ? getMoodValue(dailyLog.mood) : null;

  // Calculate score
  const score = calculateDailyScore({
    moodValue,
    completedTasks,
    totalTasks,
    completedHabits,
    totalHabits,
    waterIntakeMl: dailyLog.waterIntake,
    sleepHours: dailyLog.sleepHours,
    hasWorkout,
  });

  return score;
}

/**
 * Get weekly summary for a user
 */
export async function getWeeklySummary(
  userId: string,
  referenceDate: Date = new Date()
): Promise<WeeklySummary | null> {
  const weekStart = getStartOfWeek(referenceDate);
  const weekEnd = getEndOfWeek(referenceDate);

  // Get all daily logs for the week
  const dailyLogs = await prisma.dailyLog.findMany({
    where: {
      userId,
      date: {
        gte: weekStart,
        lte: weekEnd,
      },
    },
    include: {
      taskLogs: true,
      habitLogs: true,
      workoutLogs: true,
    },
  });

  if (dailyLogs.length === 0) {
    return null;
  }

  // Calculate averages and totals
  let totalMood = 0;
  let moodCount = 0;
  let totalSleep = 0;
  let sleepCount = 0;
  let totalWater = 0;
  let totalCompletedTasks = 0;
  let totalCompletedHabits = 0;
  let totalWorkouts = 0;
  const dailyScores: number[] = [];

  for (const log of dailyLogs) {
    // Mood
    if (log.mood !== null) {
      totalMood += getMoodValue(log.mood);
      moodCount++;
    }

    // Sleep
    if (log.sleepHours !== null) {
      totalSleep += log.sleepHours;
      sleepCount++;
    }

    // Water
    totalWater += log.waterIntake;

    // Tasks and habits from logs
    totalCompletedTasks += log.taskLogs.length;
    totalCompletedHabits += log.habitLogs.length;
    totalWorkouts += log.workoutLogs.length;

    // Calculate daily score
    const userHabits = await prisma.habit.count({ where: { userId } });
    const userTasks = await prisma.task.count({ where: { userId, completed: false } });

    const score = calculateDailyScore({
      moodValue: log.mood !== null ? getMoodValue(log.mood) : null,
      completedTasks: log.taskLogs.length,
      totalTasks: userTasks,
      completedHabits: log.habitLogs.length,
      totalHabits: userHabits,
      waterIntakeMl: log.waterIntake,
      sleepHours: log.sleepHours,
      hasWorkout: log.workoutLogs.length > 0,
    });

    dailyScores.push(score.totalScore);
  }

  // Calculate averages
  const averageMood = moodCount > 0 ? (totalMood / moodCount) * 25 : 0; // Convert to 0-100 scale
  const averageSleep = sleepCount > 0 ? totalSleep / sleepCount : 0;
  const averageDailyScore = dailyScores.length > 0
    ? dailyScores.reduce((a, b) => a + b, 0) / dailyScores.length
    : 0;

  // Generate insights
  const insights = generateInsights({
    moodScore: averageMood,
    taskCompletionRate: totalCompletedTasks > 0 ? (totalCompletedTasks / (totalCompletedTasks + 5)) * 100 : 50,
    habitCompletionRate: totalCompletedHabits > 0 ? (totalCompletedHabits / (totalCompletedHabits + 5)) * 100 : 50,
    waterIntakeScore: (totalWater / 7 / 2000) * 100,
    sleepScore: averageSleep >= 7 && averageSleep <= 9 ? 100 : averageSleep < 7 ? (averageSleep / 7) * 100 : 85,
    workoutScore: totalWorkouts > 0 ? 100 : 0,
    totalScore: averageDailyScore,
  });

  return {
    weekStart,
    weekEnd,
    averageMood: Math.round(averageMood * 100) / 100,
    averageSleep: Math.round(averageSleep * 100) / 100,
    totalWaterIntake: totalWater,
    completedTasks: totalCompletedTasks,
    completedHabits: totalCompletedHabits,
    workouts: totalWorkouts,
    averageDailyScore: Math.round(averageDailyScore * 100) / 100,
    insights,
  };
}

/**
 * Get improvement suggestions based on recent patterns
 */
export async function getImprovementSuggestions(
  userId: string,
  days = 7
): Promise<string[]> {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const summary = await getWeeklySummary(userId, endDate);

  if (!summary) {
    return ['Start tracking your daily activities to get personalized suggestions.'];
  }

  const suggestions: string[] = [];

  // Mood suggestions
  if (summary.averageMood < 50) {
    suggestions.push('Consider practicing gratitude journaling or meditation to improve your mood.');
  } else if (summary.averageMood >= 75) {
    suggestions.push('Great job maintaining a positive mood! Keep up the good work.');
  }

  // Sleep suggestions
  if (summary.averageSleep < 7) {
    suggestions.push('Try to get more sleep. Aim for 7-9 hours per night for optimal health.');
  } else if (summary.averageSleep > 9) {
    suggestions.push('You might be oversleeping. Try to maintain a consistent sleep schedule.');
  } else {
    suggestions.push('Your sleep patterns look healthy. Keep maintaining good sleep hygiene.');
  }

  // Water intake suggestions
  const dailyWaterAvg = summary.totalWaterIntake / 7;
  if (dailyWaterAvg < 1500) {
    suggestions.push('Increase your water intake. Try to drink at least 2 liters per day.');
  } else if (dailyWaterAvg >= 2000) {
    suggestions.push('Excellent hydration! You\'re meeting your daily water goals.');
  }

  // Task completion suggestions
  if (summary.completedTasks < 3) {
    suggestions.push('Try breaking down larger tasks into smaller, more manageable steps.');
  } else if (summary.completedTasks >= 5) {
    suggestions.push('Great task completion rate! Consider challenging yourself with more goals.');
  }

  // Workout suggestions
  if (summary.workouts === 0) {
    suggestions.push('Add some physical activity to your routine. Even a 15-minute walk helps.');
  } else if (summary.workouts >= 3) {
    suggestions.push('Excellent workout consistency! Keep up the great fitness routine.');
  }

  return suggestions;
}

/**
 * Get streak information for habits
 */
export async function getHabitStreaks(
  userId: string
): Promise<Array<{ habitId: string; habitName: string; currentStreak: number; longestStreak: number }>> {
  const habits = await prisma.habit.findMany({
    where: { userId },
    include: {
      habitLogs: {
        orderBy: { completedAt: 'desc' },
      },
    },
  });

  const streaks = habits.map((habit: { id: string; name: string; habitLogs: Array<{ completedAt: Date }> }) => {
    const logs = habit.habitLogs;
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    // Sort logs by date descending
    const sortedLogs = logs.sort((a: { completedAt: Date }, b: { completedAt: Date }) => b.completedAt.getTime() - a.completedAt.getTime());

    // Calculate current streak
    const today = getStartOfDay(new Date());
    let currentDate = today;

    for (const log of sortedLogs) {
      const logDate = getStartOfDay(log.completedAt);
      const diffDays = Math.round((currentDate.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24));

      if (diffDays <= 1) {
        currentStreak++;
        currentDate = logDate;
      } else {
        break;
      }
    }

    // Calculate longest streak (simplified)
    tempStreak = 0;
    let prevDate: Date | null = null;

    for (const log of sortedLogs) {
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

    return {
      habitId: habit.id,
      habitName: habit.name,
      currentStreak,
      longestStreak,
    };
  });

  return streaks;
}

/**
 * Helper function to get mood value as number
 */
function getMoodValue(mood: string): number {
  const moodMap: Record<string, number> = {
    VERY_UNHAPPY: 0,
    UNHAPPY: 1,
    NEUTRAL: 2,
    HAPPY: 3,
    VERY_HAPPY: 4,
  };
  return moodMap[mood] ?? 2;
}
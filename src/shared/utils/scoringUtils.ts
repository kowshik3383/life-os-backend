import type { DailyScore } from '@shared/types';

/**
 * Scoring utility functions for calculating daily and weekly scores
 */

// Constants for scoring
const SCORE_WEIGHTS = {
  mood: 0.2,
  tasks: 0.25,
  habits: 0.2,
  water: 0.1,
  sleep: 0.15,
  workout: 0.1,
};

const TARGETS = {
  waterIntake: 2000, // 2 liters in ml
  sleepHours: 8,
};

/**
 * Calculate mood score from Mood enum value
 * VERY_UNHAPPY = 0, UNHAPPY = 25, NEUTRAL = 50, HAPPY = 75, VERY_HAPPY = 100
 */
export function calculateMoodScore(moodValue: number | null): number {
  if (moodValue === null || moodValue === undefined) return 50; // Default to neutral
  return (moodValue / 4) * 100; // Convert 0-4 scale to 0-100
}

/**
 * Calculate task completion rate score
 */
export function calculateTaskScore(
  completedTasks: number,
  totalTasks: number
): number {
  if (totalTasks === 0) return 50; // Neutral if no tasks
  const rate = completedTasks / totalTasks;
  return rate * 100;
}

/**
 * Calculate habit completion rate score
 */
export function calculateHabitScore(
  completedHabits: number,
  totalHabits: number
): number {
  if (totalHabits === 0) return 50; // Neutral if no habits
  const rate = completedHabits / totalHabits;
  return rate * 100;
}

/**
 * Calculate water intake score
 */
export function calculateWaterScore(waterIntakeMl: number): number {
  if (waterIntakeMl <= 0) return 0;
  const rate = Math.min(waterIntakeMl / TARGETS.waterIntake, 1.5); // Cap at 150%
  return rate * 100;
}

/**
 * Calculate sleep score
 */
export function calculateSleepScore(sleepHours: number | null): number {
  if (sleepHours === null || sleepHours === undefined) return 50;
  // Optimal sleep is 7-9 hours, score decreases outside this range
  if (sleepHours >= 7 && sleepHours <= 9) {
    return 100;
  } else if (sleepHours < 7) {
    return Math.max(0, (sleepHours / 7) * 100);
  } else {
    // For > 9 hours, gradually decrease
    const excess = sleepHours - 9;
    return Math.max(0, 100 - excess * 15);
  }
}

/**
 * Calculate workout score
 */
export function calculateWorkoutScore(hasWorkout: boolean): number {
  return hasWorkout ? 100 : 0;
}

/**
 * Calculate overall daily score
 */
export function calculateDailyScore(params: {
  moodValue: number | null;
  completedTasks: number;
  totalTasks: number;
  completedHabits: number;
  totalHabits: number;
  waterIntakeMl: number;
  sleepHours: number | null;
  hasWorkout: boolean;
}): DailyScore {
  const moodScore = calculateMoodScore(params.moodValue);
  const taskScore = calculateTaskScore(params.completedTasks, params.totalTasks);
  const habitScore = calculateHabitScore(params.completedHabits, params.totalHabits);
  const waterScore = calculateWaterScore(params.waterIntakeMl);
  const sleepScore = calculateSleepScore(params.sleepHours);
  const workoutScore = calculateWorkoutScore(params.hasWorkout);

  const totalScore =
    moodScore * SCORE_WEIGHTS.mood +
    taskScore * SCORE_WEIGHTS.tasks +
    habitScore * SCORE_WEIGHTS.habits +
    waterScore * SCORE_WEIGHTS.water +
    sleepScore * SCORE_WEIGHTS.sleep +
    workoutScore * SCORE_WEIGHTS.workout;

  return {
    moodScore: Math.round(moodScore * 100) / 100,
    taskCompletionRate: Math.round(taskScore * 100) / 100,
    habitCompletionRate: Math.round(habitScore * 100) / 100,
    waterIntakeScore: Math.round(waterScore * 100) / 100,
    sleepScore: Math.round(sleepScore * 100) / 100,
    workoutScore: Math.round(workoutScore * 100) / 100,
    totalScore: Math.round(totalScore * 100) / 100,
  };
}

/**
 * Generate insights based on daily score components
 */
export function generateInsights(score: DailyScore): string[] {
  const insights: string[] = [];

  if (score.moodScore < 50) {
    insights.push('Consider practicing mindfulness or meditation to improve your mood.');
  }

  if (score.taskCompletionRate < 50) {
    insights.push('Try breaking down tasks into smaller, more manageable steps.');
  }

  if (score.habitCompletionRate < 50) {
    insights.push('Focus on building one habit at a time for better consistency.');
  }

  if (score.waterIntakeScore < 70) {
    insights.push('Increase your water intake. Aim for at least 2 liters per day.');
  }

  if (score.sleepScore < 70) {
    insights.push('Prioritize getting 7-9 hours of quality sleep each night.');
  }

  if (score.workoutScore === 0) {
    insights.push('Add some physical activity to your day, even a short walk helps.');
  }

  if (score.totalScore >= 80) {
    insights.push('Excellent work! You\'re maintaining a great balance.');
  }

  return insights;
}

/**
 * Calculate weekly average score from daily scores
 */
export function calculateWeeklyAverage(dailyScores: number[]): number {
  if (dailyScores.length === 0) return 0;
  const sum = dailyScores.reduce((acc, score) => acc + score, 0);
  return Math.round((sum / dailyScores.length) * 100) / 100;
}
import prisma from '@shared/lib/prisma';
import { getStartOfDay, getEndOfDay } from '@shared/utils/dateUtils';
import type { Priority, TaskInput, TaskUpdateInput, TaskLogInput } from './task.types';
import { AppError } from '@middlewares/errorHandler';
import { ERROR_CODES } from '@shared/constants';

/**
 * Create a new task
 */
export async function createTask(
  userId: string,
  data: TaskInput
): Promise<TaskInput & { id: string; completed: boolean; createdAt: Date; updatedAt: Date }> {
  const { title, description, priority = 'MEDIUM', isRecurring = false, dueDate } = data;

  const task = await prisma.task.create({
    data: {
      title,
      description,
      priority,
      isRecurring,
      dueDate: dueDate ? new Date(dueDate) : null,
      completed: false,
      userId,
    },
  });

  return task;
}

/**
 * Get all tasks for a user with optional filters
 */
export async function getTasks(
  userId: string,
  filters?: {
    completed?: boolean;
    priority?: Priority;
    isRecurring?: boolean;
    dueDate?: Date;
  }
): Promise<Array<TaskInput & { id: string; completed: boolean; createdAt: Date; updatedAt: Date }>> {
  const where: Record<string, unknown> = {
    userId,
  };

  if (filters) {
    if (filters.completed !== undefined) {
      where.completed = filters.completed;
    }
    if (filters.priority) {
      where.priority = filters.priority;
    }
    if (filters.isRecurring !== undefined) {
      where.isRecurring = filters.isRecurring;
    }
    if (filters.dueDate) {
      const startOfDay = getStartOfDay(filters.dueDate);
      const endOfDay = getEndOfDay(filters.dueDate);
      where.dueDate = {
        gte: startOfDay,
        lt: endOfDay,
      };
    }
  }

  const tasks = await prisma.task.findMany({
    where,
    orderBy: [
      { dueDate: 'asc' },
      { createdAt: 'desc' },
    ],
  });

  return tasks;
}

/**
 * Get task by ID
 */
export async function getTaskById(
  taskId: string,
  userId: string
): Promise<(TaskInput & { id: string; completed: boolean; createdAt: Date; updatedAt: Date }) | null> {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
  });

  if (!task || task.userId !== userId) {
    return null;
  }

  return task;
}

/**
 * Update a task
 */
export async function updateTask(
  taskId: string,
  userId: string,
  data: TaskUpdateInput
): Promise<TaskInput & { id: string; completed: boolean; createdAt: Date; updatedAt: Date } | null> {
  // Verify task belongs to user
  const existingTask = await prisma.task.findUnique({
    where: { id: taskId },
  });

  if (!existingTask || existingTask.userId !== userId) {
    throw new AppError(
      ERROR_CODES.NOT_FOUND,
      'Task not found',
      404
    );
  }

  const updatedTask = await prisma.task.update({
    where: { id: taskId },
    data: {
      ...data,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
    },
  });

  return updatedTask;
}

/**
 * Delete a task
 */
export async function deleteTask(
  taskId: string,
  userId: string
): Promise<void> {
  // Verify task belongs to user
  const existingTask = await prisma.task.findUnique({
    where: { id: taskId },
  });

  if (!existingTask || existingTask.userId !== userId) {
    throw new AppError(
      ERROR_CODES.NOT_FOUND,
      'Task not found',
      404
    );
  }

  await prisma.task.delete({
    where: { id: taskId },
  });
}

/**
 * Mark a task as complete (create TaskLog)
 */
export async function completeTask(
  userId: string,
  data: TaskLogInput,
  date: Date = new Date()
): Promise<TaskLogInput & { id: string; completedAt: Date; dailyLogId: string | null }> {
  const { taskId, notes } = data;

  // Verify task exists and belongs to user
  const task = await prisma.task.findUnique({
    where: { id: taskId },
  });

  if (!task) {
    throw new AppError(
      ERROR_CODES.NOT_FOUND,
      'Task not found',
      404
    );
  }

  if (task.userId !== userId) {
    throw new AppError(
      ERROR_CODES.NOT_FOUND,
      'Task not found',
      404
    );
  }

  // Check if task is already completed
  if (task.completed) {
    throw new AppError(
      ERROR_CODES.ALREADY_COMPLETED,
      'Task is already completed',
      400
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

  // Create task log and mark task as completed (in a transaction)
  const [taskLog] = await prisma.$transaction([
    prisma.taskLog.create({
      data: {
        taskId,
        dailyLogId: dailyLog.id,
        notes,
      },
    }),
    prisma.task.update({
      where: { id: taskId },
      data: { completed: true },
    }),
  ]);

  return taskLog;
}

/**
 * Get task logs for a date range
 */
export async function getTaskLogs(
  userId: string,
  startDate: Date,
  endDate: Date
): Promise<Array<TaskLogInput & { id: string; completedAt: Date; dailyLogId: string | null; task: { title: string } }>> {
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

  // Get task logs
  const taskLogs = await prisma.taskLog.findMany({
    where: {
      dailyLogId: {
        in: dailyLogIds,
      },
    },
    include: {
      task: {
        select: { title: true },
      },
    },
    orderBy: {
      completedAt: 'desc',
    },
  });

  return taskLogs;
}

/**
 * Get today's task logs
 */
export async function getTodayTaskLogs(
  userId: string
): Promise<Array<TaskLogInput & { id: string; completedAt: Date; dailyLogId: string | null; task: { title: string } }>> {
  return getTaskLogs(userId, new Date(), new Date());
}
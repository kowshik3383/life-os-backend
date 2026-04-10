import type { Request, Response, NextFunction } from 'express';
import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  completeTask,
  getTodayTaskLogs,
} from './task.service';
import type { ApiResponse, AuthRequest } from '@shared/types';
import type { Priority, TaskLogInput } from './task.types';

/**
 * 🔧 Utility: Parse boolean safely
 */
function parseBoolean(value: unknown): boolean | undefined {
  if (value === undefined || value === null) return undefined;

  if (typeof value === 'boolean') return value;

  if (typeof value === 'string') {
    if (value.toLowerCase() === 'true') return true;
    if (value.toLowerCase() === 'false') return false;
  }

  return undefined;
}

/**
 * 🔧 Utility: Parse date safely
 */
function parseDate(value: unknown): Date | undefined {
  if (!value) return undefined;

  const date = new Date(value as string);
  return isNaN(date.getTime()) ? undefined : date;
}

/**
 * Create a new task
 * POST /tasks
 */
export async function createTaskController(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;

    const task = await createTask(userId, req.body);

    const response: ApiResponse<typeof task> = {
      success: true,
      message: 'Task created successfully',
      data: task,
    };

    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Get all tasks for the user
 * GET /tasks?completed=false&priority=HIGH
 */
export async function listTasks(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const { completed, priority, isRecurring, dueDate } = req.query;

    const filters: {
      completed?: boolean;
      priority?: Priority;
      isRecurring?: boolean;
      dueDate?: Date;
    } = {};

    // ✅ Safe parsing
    const parsedCompleted = parseBoolean(completed);
    if (parsedCompleted !== undefined) {
      filters.completed = parsedCompleted;
    }

    if (priority) {
      filters.priority = priority as Priority;
    }

    const parsedRecurring = parseBoolean(isRecurring);
    if (parsedRecurring !== undefined) {
      filters.isRecurring = parsedRecurring;
    }

    const parsedDate = parseDate(dueDate);
    if (parsedDate) {
      filters.dueDate = parsedDate;
    }

    const tasks = await getTasks(userId, filters);

    const response: ApiResponse<typeof tasks> = {
      success: true,
      data: tasks,
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
}

/**
 * Get task by ID
 * GET /tasks/:id
 */
export async function getTask(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    const task = await getTaskById(id, userId);

    if (!task) {
      res.status(404).json({
        success: false,
        message: 'Task not found',
      } as ApiResponse);
      return;
    }

    res.status(200).json({
      success: true,
      data: task,
    } as ApiResponse<typeof task>);
  } catch (error) {
    next(error);
  }
}

/**
 * Update a task
 * PATCH /tasks/:id
 */
export async function updateTaskController(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    const task = await updateTask(id, userId, req.body);

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: task,
    } as ApiResponse<typeof task>);
  } catch (error) {
    next(error);
  }
}

/**
 * Delete a task
 * DELETE /tasks/:id
 */
export async function deleteTaskController(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    await deleteTask(id, userId);

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
    } as ApiResponse);
  } catch (error) {
    next(error);
  }
}

/**
 * Mark a task as complete
 * POST /task-log/complete
 */
export async function completeTaskController(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const { taskId, notes } = req.body as TaskLogInput;

    if (!taskId) {
      res.status(400).json({
        success: false,
        message: 'Task ID is required',
      } as ApiResponse);
      return;
    }

    const taskLog = await completeTask(userId, { taskId, notes });

    res.status(201).json({
      success: true,
      message: 'Task completed successfully',
      data: taskLog,
    } as ApiResponse<typeof taskLog>);
  } catch (error) {
    next(error);
  }
}

/**
 * Get today's task logs
 * GET /task-log/today
 */
export async function getTodayTaskLogsController(
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;

    const taskLogs = await getTodayTaskLogs(userId);

    res.status(200).json({
      success: true,
      data: taskLogs,
    } as ApiResponse<typeof taskLogs>);
  } catch (error) {
    next(error);
  }
}
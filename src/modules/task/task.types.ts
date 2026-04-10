// Priority enum values
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface TaskInput {
  title: string;
  description?: string;
  priority?: Priority;
  isRecurring?: boolean;
  dueDate?: Date | string;
}

export interface TaskUpdateInput {
  title?: string;
  description?: string;
  priority?: Priority;
  isRecurring?: boolean;
  dueDate?: Date | string;
  completed?: boolean;
}

export interface TaskLogInput {
  taskId: string;
  notes?: string;
}

export interface TaskResponse {
  id: string;
  title: string;
  description: string | null;
  priority: Priority;
  isRecurring: boolean;
  dueDate: Date | null;
  completed: boolean;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaskLogResponse {
  id: string;
  taskId: string;
  completedAt: Date;
  notes: string | null;
  dailyLogId: string | null;
}
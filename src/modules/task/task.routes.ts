import { Router } from 'express';
import {
  createTaskController,
  listTasks,
  getTask,
  updateTaskController,
  deleteTaskController,
  completeTaskController,
  getTodayTaskLogsController,
} from './task.controller';
import { authenticate } from '@middlewares/authenticate';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Task routes
router.post('/', createTaskController);
router.get('/', listTasks);
router.get('/:id', getTask);
router.patch('/:id', updateTaskController);
router.delete('/:id', deleteTaskController);

// Task log routes
router.post('/task-log/complete', completeTaskController);
router.get('/task-log/today', getTodayTaskLogsController);

export default router;
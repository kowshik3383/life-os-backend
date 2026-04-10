import { Router } from 'express';
import {
  createHabitController,
  listHabits,
  getHabit,
  updateHabitController,
  deleteHabitController,
  completeHabitController,
  getTodayHabitLogsController,
  getHabitStreakController,
} from './habit.controller';
import { authenticate } from '@middlewares/authenticate';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Habit routes
router.post('/', createHabitController);
router.get('/', listHabits);
router.get('/:id', getHabit);
router.get('/:id/streak', getHabitStreakController);
router.patch('/:id', updateHabitController);
router.delete('/:id', deleteHabitController);

// Habit log routes
router.post('/habit-log/complete', completeHabitController);
router.get('/habit-log/today', getTodayHabitLogsController);

export default router;
import { Router } from 'express';
import {
  getDailyScore,
  getWeeklySummaryController,
  getSuggestions,
  getHabitStreaksController,
} from './insight.controller';
import { authenticate } from '@middlewares/authenticate';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Routes
router.get('/score', getDailyScore);
router.get('/weekly', getWeeklySummaryController);
router.get('/suggestions', getSuggestions);
router.get('/streaks', getHabitStreaksController);

export default router;
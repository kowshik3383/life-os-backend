import { Router } from 'express';
import {
  getTodayLog,
  getDailyLog,
  updateLog,
  addWater,
  setMood,
  setNotes,
  setSleep,
  getLogsByRange,
} from './dailyLog.controller';
import { authenticate } from '@middlewares/authenticate';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Routes
router.get('/today', getTodayLog);
router.get('/', getDailyLog);
router.get('/range', getLogsByRange);
router.patch('/', updateLog);
router.post('/water', addWater);
router.post('/mood', setMood);
router.post('/notes', setNotes);
router.post('/sleep', setSleep);

export default router;
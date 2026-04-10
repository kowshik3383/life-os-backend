import { Router } from 'express';
import {
  getProfile,
  updateProfile,
  deleteAccount,
  getStats,
  getActivitySummary,
} from './user.controller';
import { authenticate } from '@middlewares/authenticate';

const router = Router();

// All routes require authentication
router.use(authenticate);

// User routes
router.get('/profile', getProfile);
router.patch('/profile', updateProfile);
router.delete('/account', deleteAccount);
router.get('/stats', getStats);
router.get('/activity', getActivitySummary);

export default router;
import { Router } from 'express';
import {
  listExercises,
  getExercise,
  generateWorkoutPlan,
  completeWorkout,
  listWorkouts,
  getTodayWorkoutsController,
  removeWorkout,
} from './fitness.controller';
import { authenticate } from '@middlewares/authenticate';

const router = Router();

// Public route - list exercises
router.get('/exercises', listExercises);
router.get('/exercises/:id', getExercise);

// Protected routes - require authentication
router.use(authenticate);

// Workout generation and logging
router.post('/workout/generate', generateWorkoutPlan);
router.post('/workout/complete', completeWorkout);
router.get('/workouts', listWorkouts);
router.get('/workouts/today', getTodayWorkoutsController);
router.delete('/workouts/:id', removeWorkout);

export default router;
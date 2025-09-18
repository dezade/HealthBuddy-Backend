import express from 'express';
import { PlansController } from '@/controllers/plansController';
import { authenticate } from '@/middleware/auth';

const router = express.Router();

router.use(authenticate);

// Meal Plans
router.get('/meals', PlansController.getMealPlans);
router.get('/meals/:id', PlansController.getMealPlan);
router.put('/meals/:id', PlansController.updateMealPlan);
router.delete('/meals/:id', PlansController.deleteMealPlan);

// Workout Plans
router.get('/workouts', PlansController.getWorkoutPlans);
router.get('/workouts/:id', PlansController.getWorkoutPlan);
router.put('/workouts/:id', PlansController.updateWorkoutPlan);
router.delete('/workouts/:id', PlansController.deleteWorkoutPlan);

export default router;
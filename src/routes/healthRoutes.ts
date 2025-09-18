import express from 'express';
import { HealthController } from '@/controllers/healthController';
import { authenticate } from '@/middleware/auth';

const router = express.Router();

router.use(authenticate); // All health routes require authentication

// Health Metrics
router.post('/metrics', HealthController.addHealthMetric);
router.get('/metrics', HealthController.getHealthMetrics);

// Nutrition
router.post('/nutrition', HealthController.addNutritionEntry);
router.get('/nutrition', HealthController.getNutritionEntries);

// Exercise
router.post('/exercise', HealthController.addExercise);
router.get('/exercise', HealthController.getExercises);

// Dashboard
router.get('/dashboard', HealthController.getDashboard);

export default router;
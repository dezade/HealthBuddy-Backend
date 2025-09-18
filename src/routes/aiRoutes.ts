import express from 'express';
import { AIController } from '@/controllers/aiController';
import { authenticate } from '@/middleware/auth';

const router = express.Router();

router.use(authenticate); // All AI routes require authentication

router.post('/symptom-check', AIController.symptomCheck);
router.post('/mental-health-chat', AIController.mentalHealthChat);
router.post('/generate-meal-plan', AIController.generateMealPlan);
router.post('/generate-workout-plan', AIController.generateWorkoutPlan);

export default router;
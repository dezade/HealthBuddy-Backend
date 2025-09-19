import express from 'express';
import authRoutes from './authRoutes';
import userRoutes from './userRoutes';
import healthRoutes from './healthRoutes';
import aiRoutes from './aiRoutes';
import reportsRoutes from './reportsRoutes';
import plansRoutes from './plansRoutes';
import notificationsRoutes from './notificationsRoutes';

// Update the main router
const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/health', healthRoutes);
router.use('/ai', aiRoutes);
router.use('/reports', reportsRoutes);
router.use('/plans', plansRoutes);
router.use('/notifications', notificationsRoutes);

export default router;
import express from 'express';
import { NotificationsController } from '@/controllers/notificationsController';
import { authenticate } from '@/middleware/auth';

const router = express.Router();

router.use(authenticate);

router.get('/', NotificationsController.getNotifications);
router.put('/:id/read', NotificationsController.markAsRead);
router.put('/read-all', NotificationsController.markAllAsRead);
router.delete('/:id', NotificationsController.deleteNotification);

export default router;
import express from 'express';
import { UserController } from '@/controllers/userController';
import { authenticate } from '@/middleware/auth';

const router = express.Router();

router.use(authenticate); // All user routes require authentication

router.get('/profile', UserController.getProfile);
router.put('/profile', UserController.updateProfile);
router.put('/change-password', UserController.changePassword);
router.delete('/account', UserController.deleteAccount);

export default router;
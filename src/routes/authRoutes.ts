import express from 'express';
import { AuthController } from '@/controllers/authController';
import { validate } from '@/middleware/validation';
import {
  registerValidation,
  loginValidation,
  refreshTokenValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
} from '@/validations/auth';
import { authenticate } from '@/middleware/auth';

const router = express.Router();

router.post('/register', validate(registerValidation), AuthController.register);
router.post('/login', validate(loginValidation), AuthController.login);
router.post('/refresh', validate(refreshTokenValidation), AuthController.refreshToken);
router.post('/logout', authenticate, AuthController.logout);
router.post('/forgot-password', validate(forgotPasswordValidation), AuthController.forgotPassword);
router.post('/reset-password', validate(resetPasswordValidation), AuthController.resetPassword);
router.post('/verify-email', AuthController.verifyEmail);

export default router;
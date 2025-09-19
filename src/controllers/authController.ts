import { Request, Response, NextFunction } from 'express';
import { prisma } from '@/config/database';
import { AuthUtils } from '@/utils/auth';
import { emailService } from '@/services/emailService';
import { ApiError } from '@/utils/apiError';
import { AuthRequest } from '@/middleware/auth';
import logger from '@/utils/logger';

export class AuthController {
  static async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password, firstName, lastName, dateOfBirth, gender } = req.body;

      // Check if user exists
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        throw new ApiError(400, 'User already exists with this email');
      }

      // Hash password
      const passwordHash = await AuthUtils.hashPassword(password);

      // Create user
      const user = await prisma.user.create({
        data: {
          email,
          passwordHash,
          firstName,
          lastName,
          dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
          gender,
        },
      });

      // Create user profile
      await prisma.userProfile.create({
        data: {
          userId: user.id,
        },
      });

      // Generate email verification token
      const verificationToken = AuthUtils.generateEmailVerificationToken();
      await AuthUtils.storeEmailVerificationToken(user.id, verificationToken);

      // Send verification email (non-blocking)
      let emailSent = false;
      try {
        await emailService.sendVerificationEmail(email, verificationToken);
        emailSent = true;
        logger.info(`Verification email sent successfully to ${email}`);
      } catch (emailError) {
        logger.warn(`Failed to send verification email to ${email}:`, emailError);
        // Don't fail the registration if email fails
      }

      res.status(201).json({
        success: true,
        message: emailSent 
          ? 'User registered successfully. Please check your email to verify your account.'
          : 'User registered successfully. Email verification is temporarily unavailable, but you can still use your account.',
        data: {
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            isEmailVerified: user.isEmailVerified,
          },
          emailSent,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body;

      // Find user
      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        throw new ApiError(401, 'Invalid email or password');
      }

      // Check password
      const isValidPassword = await AuthUtils.comparePassword(password, user.passwordHash);
      if (!isValidPassword) {
        throw new ApiError(401, 'Invalid email or password');
      }

      // Generate tokens
      const accessToken = AuthUtils.generateAccessToken({
        userId: user.id,
        email: user.email,
        role: user.role,
      });

      const refreshToken = AuthUtils.generateRefreshToken();
      await AuthUtils.storeRefreshToken(user.id, refreshToken);

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            isEmailVerified: user.isEmailVerified,
          },
          tokens: {
            accessToken,
            refreshToken,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { refreshToken } = req.body;

      const user = await AuthUtils.validateRefreshToken(refreshToken);
      if (!user) {
        throw new ApiError(401, 'Invalid or expired refresh token');
      }

      // Generate new tokens
      const newAccessToken = AuthUtils.generateAccessToken({
        userId: user.id,
        email: user.email,
        role: user.role,
      });

      const newRefreshToken = AuthUtils.generateRefreshToken();

      // Revoke old refresh token and store new one
      await AuthUtils.revokeRefreshToken(refreshToken);
      await AuthUtils.storeRefreshToken(user.id, newRefreshToken);

      res.json({
        success: true,
        message: 'Token refreshed successfully',
        data: {
          tokens: {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async logout(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (refreshToken) {
        await AuthUtils.revokeRefreshToken(refreshToken);
      }

      res.json({
        success: true,
        message: 'Logout successful',
      });
    } catch (error) {
      next(error);
    }
  }

  static async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email } = req.body;

      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        // Don't reveal if user exists
        res.json({
          success: true,
          message: 'If an account with this email exists, you will receive a password reset email.',
        });
        return;
      }

      // Generate password reset token
      const resetToken = AuthUtils.generatePasswordResetToken();
      await AuthUtils.storePasswordResetToken(user.id, resetToken);

      // Send password reset email
      await emailService.sendPasswordResetEmail(email, resetToken);

      res.json({
        success: true,
        message: 'If an account with this email exists, you will receive a password reset email.',
      });
    } catch (error) {
      next(error);
    }
  }

  static async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { token, password } = req.body;

      const resetToken = await prisma.passwordResetToken.findUnique({
        where: { token },
        include: { user: true },
      });

      if (!resetToken || resetToken.used || resetToken.expiresAt < new Date()) {
        throw new ApiError(400, 'Invalid or expired reset token');
      }

      // Hash new password
      const passwordHash = await AuthUtils.hashPassword(password);

      // Update user password
      await prisma.user.update({
        where: { id: resetToken.userId },
        data: { passwordHash },
      });

      // Mark token as used
      await prisma.passwordResetToken.update({
        where: { id: resetToken.id },
        data: { used: true },
      });

      // Revoke all refresh tokens for security
      await AuthUtils.revokeAllUserTokens(resetToken.userId);

      res.json({
        success: true,
        message: 'Password reset successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  static async verifyEmail(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { token } = req.body;

      const verificationToken = await prisma.emailVerificationToken.findUnique({
        where: { token },
        include: { user: true },
      });

      if (!verificationToken || verificationToken.used || verificationToken.expiresAt < new Date()) {
        throw new ApiError(400, 'Invalid or expired verification token');
      }

      // Update user email verification status
      await prisma.user.update({
        where: { id: verificationToken.userId },
        data: { isEmailVerified: true },
      });

      // Mark token as used
      await prisma.emailVerificationToken.update({
        where: { id: verificationToken.id },
        data: { used: true },
      });

      res.json({
        success: true,
        message: 'Email verified successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}
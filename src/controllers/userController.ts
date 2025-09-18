import { Request, Response, NextFunction } from 'express';
import { prisma } from '@/config/database';
import { ApiError } from '@/utils/apiError';
import { AuthRequest } from '@/middleware/auth';
import { AuthUtils } from '@/utils/auth';

export class UserController {
  static async getProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user!.userId },
        include: {
          profile: true,
          healthcareProfessionalProfile: true,
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          dateOfBirth: true,
          gender: true,
          height: true,
          activityLevel: true,
          medicalConditions: true,
          allergies: true,
          role: true,
          isEmailVerified: true,
          profilePictureUrl: true,
          profile: true,
          healthcareProfessionalProfile: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      if (!user) {
        throw new ApiError(404, 'User not found');
      }

      res.json({
        success: true,
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const {
        firstName,
        lastName,
        dateOfBirth,
        gender,
        height,
        activityLevel,
        medicalConditions,
        allergies,
        profileData,
      } = req.body;

      // Update user basic info
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          firstName,
          lastName,
          dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
          gender,
          height,
          activityLevel,
          medicalConditions,
          allergies,
        },
      });

      // Update user profile if provided
      if (profileData) {
        await prisma.userProfile.upsert({
          where: { userId },
          update: {
            currentWeight: profileData.currentWeight,
            goalWeight: profileData.goalWeight,
            fitnessGoals: profileData.fitnessGoals,
            dietaryPreferences: profileData.dietaryPreferences,
            emergencyContactName: profileData.emergencyContactName,
            emergencyContactPhone: profileData.emergencyContactPhone,
            preferredLanguage: profileData.preferredLanguage,
            timezone: profileData.timezone,
          },
          create: {
            userId,
            currentWeight: profileData.currentWeight,
            goalWeight: profileData.goalWeight,
            fitnessGoals: profileData.fitnessGoals || [],
            dietaryPreferences: profileData.dietaryPreferences || [],
            emergencyContactName: profileData.emergencyContactName,
            emergencyContactPhone: profileData.emergencyContactPhone,
            preferredLanguage: profileData.preferredLanguage || 'en',
            timezone: profileData.timezone || 'UTC',
          },
        });
      }

      res.json({
        success: true,
        message: 'Profile updated successfully',
        data: { user: updatedUser },
      });
    } catch (error) {
      next(error);
    }
  }

  static async changePassword(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { currentPassword, newPassword } = req.body;

      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new ApiError(404, 'User not found');
      }

      // Verify current password
      const isCurrentPasswordValid = await AuthUtils.comparePassword(currentPassword, user.passwordHash);
      if (!isCurrentPasswordValid) {
        throw new ApiError(400, 'Current password is incorrect');
      }

      // Hash new password
      const newPasswordHash = await AuthUtils.hashPassword(newPassword);

      // Update password
      await prisma.user.update({
        where: { id: userId },
        data: { passwordHash: newPasswordHash },
      });

      // Revoke all refresh tokens for security
      await AuthUtils.revokeAllUserTokens(userId);

      res.json({
        success: true,
        message: 'Password changed successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteAccount(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { password } = req.body;

      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new ApiError(404, 'User not found');
      }

      // Verify password
      const isPasswordValid = await AuthUtils.comparePassword(password, user.passwordHash);
      if (!isPasswordValid) {
        throw new ApiError(400, 'Password is incorrect');
      }

      // Delete user (CASCADE will handle related records)
      await prisma.user.delete({
        where: { id: userId },
      });

      res.json({
        success: true,
        message: 'Account deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}
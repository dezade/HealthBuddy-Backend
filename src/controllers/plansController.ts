import { Request, Response, NextFunction } from 'express';
import { prisma } from '@/config/database';
import { ApiError } from '@/utils/apiError';
import { AuthRequest } from '@/middleware/auth';

export class PlansController {
  // Meal Plans
  static async getMealPlans(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { isActive } = req.query;

      const where: any = { userId };
      if (isActive !== undefined) {
        where.isActive = isActive === 'true';
      }

      const mealPlans = await prisma.mealPlan.findMany({
        where,
        include: { items: true },
        orderBy: { createdAt: 'desc' },
      });

      res.json({
        success: true,
        data: { mealPlans },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getMealPlan(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { id } = req.params;

      const mealPlan = await prisma.mealPlan.findFirst({
        where: { id, userId },
        include: { items: { orderBy: { orderIndex: 'asc' } } },
      });

      if (!mealPlan) {
        throw new ApiError(404, 'Meal plan not found');
      }

      res.json({
        success: true,
        data: { mealPlan },
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateMealPlan(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { id } = req.params;
      const updateData = req.body;

      const mealPlan = await prisma.mealPlan.findFirst({
        where: { id, userId },
      });

      if (!mealPlan) {
        throw new ApiError(404, 'Meal plan not found');
      }

      const updatedMealPlan = await prisma.mealPlan.update({
        where: { id },
        data: updateData,
        include: { items: true },
      });

      res.json({
        success: true,
        message: 'Meal plan updated successfully',
        data: { mealPlan: updatedMealPlan },
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteMealPlan(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { id } = req.params;

      const mealPlan = await prisma.mealPlan.findFirst({
        where: { id, userId },
      });

      if (!mealPlan) {
        throw new ApiError(404, 'Meal plan not found');
      }

      await prisma.mealPlan.delete({
        where: { id },
      });

      res.json({
        success: true,
        message: 'Meal plan deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  // Workout Plans
  static async getWorkoutPlans(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { isActive } = req.query;

      const where: any = { userId };
      if (isActive !== undefined) {
        where.isActive = isActive === 'true';
      }

      const workoutPlans = await prisma.workoutPlan.findMany({
        where,
        include: { exercises: true },
        orderBy: { createdAt: 'desc' },
      });

      res.json({
        success: true,
        data: { workoutPlans },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getWorkoutPlan(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { id } = req.params;

      const workoutPlan = await prisma.workoutPlan.findFirst({
        where: { id, userId },
        include: { exercises: { orderBy: [{ dayOfWeek: 'asc' }, { orderIndex: 'asc' }] } },
      });

      if (!workoutPlan) {
        throw new ApiError(404, 'Workout plan not found');
      }

      res.json({
        success: true,
        data: { workoutPlan },
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateWorkoutPlan(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { id } = req.params;
      const updateData = req.body;

      const workoutPlan = await prisma.workoutPlan.findFirst({
        where: { id, userId },
      });

      if (!workoutPlan) {
        throw new ApiError(404, 'Workout plan not found');
      }

      const updatedWorkoutPlan = await prisma.workoutPlan.update({
        where: { id },
        data: updateData,
        include: { exercises: true },
      });

      res.json({
        success: true,
        message: 'Workout plan updated successfully',
        data: { workoutPlan: updatedWorkoutPlan },
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteWorkoutPlan(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { id } = req.params;

      const workoutPlan = await prisma.workoutPlan.findFirst({
        where: { id, userId },
      });

      if (!workoutPlan) {
        throw new ApiError(404, 'Workout plan not found');
      }

      await prisma.workoutPlan.delete({
        where: { id },
      });

      res.json({
        success: true,
        message: 'Workout plan deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}
import { Request, Response, NextFunction } from 'express';
import { prisma } from '@/config/database';
import { ApiError } from '@/utils/apiError';
import { AuthRequest } from '@/middleware/auth';
import { startOfDay, endOfDay, subDays, format } from 'date-fns';

export class HealthController {
  // Health Metrics
  static async addHealthMetric(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const metricData = req.body;

      const healthMetric = await prisma.healthMetric.create({
        data: {
          ...metricData,
          userId,
          date: new Date(metricData.date),
        },
      });

      res.status(201).json({
        success: true,
        message: 'Health metric added successfully',
        data: { healthMetric },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getHealthMetrics(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { startDate, endDate, limit = 30 } = req.query;

      const where: any = { userId };

      if (startDate && endDate) {
        where.date = {
          gte: new Date(startDate as string),
          lte: new Date(endDate as string),
        };
      }

      const healthMetrics = await prisma.healthMetric.findMany({
        where,
        orderBy: { date: 'desc' },
        take: parseInt(limit as string),
      });

      res.json({
        success: true,
        data: { healthMetrics },
      });
    } catch (error) {
      next(error);
    }
  }

  // Daily Nutrition
  static async addNutritionEntry(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const nutritionData = req.body;

      const nutritionEntry = await prisma.dailyNutrition.create({
        data: {
          ...nutritionData,
          userId,
          date: new Date(nutritionData.date),
        },
      });

      res.status(201).json({
        success: true,
        message: 'Nutrition entry added successfully',
        data: { nutritionEntry },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getNutritionEntries(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { date } = req.query;

      const targetDate = date ? new Date(date as string) : new Date();
      
      const nutritionEntries = await prisma.dailyNutrition.findMany({
        where: {
          userId,
          date: {
            gte: startOfDay(targetDate),
            lte: endOfDay(targetDate),
          },
        },
        orderBy: { createdAt: 'asc' },
      });

      // Calculate daily totals
      const dailyTotals = nutritionEntries.reduce((totals, entry) => ({
        calories: totals.calories + (entry.calories?.toNumber() || 0),
        protein: totals.protein + (entry.protein?.toNumber() || 0),
        carbohydrates: totals.carbohydrates + (entry.carbohydrates?.toNumber() || 0),
        fat: totals.fat + (entry.fat?.toNumber() || 0),
        fiber: totals.fiber + (entry.fiber?.toNumber() || 0),
      }), { calories: 0, protein: 0, carbohydrates: 0, fat: 0, fiber: 0 });

      res.json({
        success: true,
        data: { 
          nutritionEntries,
          dailyTotals,
          date: format(targetDate, 'yyyy-MM-dd'),
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // Exercise Activities
  static async addExercise(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const exerciseData = req.body;

      const exercise = await prisma.exerciseActivity.create({
        data: {
          ...exerciseData,
          userId,
          date: new Date(exerciseData.date),
        },
      });

      res.status(201).json({
        success: true,
        message: 'Exercise added successfully',
        data: { exercise },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getExercises(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { startDate, endDate } = req.query;

      const where: any = { userId };

      if (startDate && endDate) {
        where.date = {
          gte: new Date(startDate as string),
          lte: new Date(endDate as string),
        };
      }

      const exercises = await prisma.exerciseActivity.findMany({
        where,
        orderBy: { date: 'desc' },
      });

      res.json({
        success: true,
        data: { exercises },
      });
    } catch (error) {
      next(error);
    }
  }

  // Dashboard Summary
  static async getDashboard(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const today = new Date();
      const weekAgo = subDays(today, 7);

      // Get today's nutrition
      const todayNutrition = await prisma.dailyNutrition.findMany({
        where: {
          userId,
          date: {
            gte: startOfDay(today),
            lte: endOfDay(today),
          },
        },
      });

      // Get today's exercises
      const todayExercises = await prisma.exerciseActivity.findMany({
        where: {
          userId,
          date: {
            gte: startOfDay(today),
            lte: endOfDay(today),
          },
        },
      });

      // Get latest health metrics
      const latestMetrics = await prisma.healthMetric.findFirst({
        where: { userId },
        orderBy: { date: 'desc' },
      });

      // Get week's summary
      const weeklyStats = await prisma.healthMetric.findMany({
        where: {
          userId,
          date: {
            gte: weekAgo,
            lte: today,
          },
        },
        orderBy: { date: 'desc' },
      });

      // Calculate daily nutrition totals
      const nutritionTotals = todayNutrition.reduce((totals, entry) => ({
        calories: totals.calories + (entry.calories?.toNumber() || 0),
        protein: totals.protein + (entry.protein?.toNumber() || 0),
        carbohydrates: totals.carbohydrates + (entry.carbohydrates?.toNumber() || 0),
        fat: totals.fat + (entry.fat?.toNumber() || 0),
      }), { calories: 0, protein: 0, carbohydrates: 0, fat: 0 });

      // Calculate exercise totals
      const exerciseTotals = todayExercises.reduce((totals, exercise) => ({
        totalDuration: totals.totalDuration + (exercise.durationMinutes || 0),
        totalCaloriesBurned: totals.totalCaloriesBurned + (exercise.caloriesBurned?.toNumber() || 0),
        exerciseCount: totals.exerciseCount + 1,
      }), { totalDuration: 0, totalCaloriesBurned: 0, exerciseCount: 0 });

      res.json({
        success: true,
        data: {
          todayNutrition: nutritionTotals,
          todayExercise: exerciseTotals,
          latestMetrics,
          weeklyStats,
          summaryDate: format(today, 'yyyy-MM-dd'),
        },
      });
    } catch (error) {
      next(error);
    }
  }
}
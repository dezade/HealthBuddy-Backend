import { Request, Response, NextFunction } from 'express';
import { prisma } from '@/config/database';
import { ApiError } from '@/utils/apiError';
import { AuthRequest } from '@/middleware/auth';
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, subWeeks, subMonths } from 'date-fns';

export class ReportsController {
  static async generateHealthReport(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { reportType = 'WEEKLY' } = req.body;

      let periodStart: Date;
      let periodEnd: Date;
      const now = new Date();

      switch (reportType) {
        case 'WEEKLY':
          periodStart = startOfWeek(subWeeks(now, 1));
          periodEnd = endOfWeek(subWeeks(now, 1));
          break;
        case 'MONTHLY':
          periodStart = startOfMonth(subMonths(now, 1));
          periodEnd = endOfMonth(subMonths(now, 1));
          break;
        default:
          periodStart = startOfWeek(subWeeks(now, 1));
          periodEnd = endOfWeek(subWeeks(now, 1));
      }

      // Gather data for the report period
      const [healthMetrics, nutrition, exercises, mentalHealthSessions] = await Promise.all([
        prisma.healthMetric.findMany({
          where: {
            userId,
            date: { gte: periodStart, lte: periodEnd },
          },
          orderBy: { date: 'asc' },
        }),
        prisma.dailyNutrition.findMany({
          where: {
            userId,
            date: { gte: periodStart, lte: periodEnd },
          },
        }),
        prisma.exerciseActivity.findMany({
          where: {
            userId,
            date: { gte: periodStart, lte: periodEnd },
          },
        }),
        prisma.mentalHealthSession.findMany({
          where: {
            userId,
            createdAt: { gte: periodStart, lte: periodEnd },
          },
        }),
      ]);

      // Calculate averages and totals
      const avgCaloriesConsumed = nutrition.length > 0 
        ? nutrition.reduce((sum, n) => sum + (n.calories?.toNumber() || 0), 0) / nutrition.length
        : 0;

      const avgCaloriesBurned = exercises.length > 0
        ? exercises.reduce((sum, e) => sum + (e.caloriesBurned?.toNumber() || 0), 0) / exercises.length
        : 0;

      const avgSleepHours = healthMetrics.length > 0
        ? healthMetrics.reduce((sum, h) => sum + (h.sleepHours?.toNumber() || 0), 0) / healthMetrics.length
        : 0;

      const avgMoodRating = healthMetrics.length > 0
        ? healthMetrics.reduce((sum, h) => sum + (h.moodRating || 0), 0) / healthMetrics.length
        : 0;

      const avgStressLevel = healthMetrics.length > 0
        ? healthMetrics.reduce((sum, h) => sum + (h.stressLevel || 0), 0) / healthMetrics.length
        : 0;

      const weightChange = healthMetrics.length > 1
        ? (healthMetrics[healthMetrics.length - 1].weight?.toNumber() || 0) - (healthMetrics[0].weight?.toNumber() || 0)
        : 0;

      // Generate achievements and recommendations
      const achievements = this.generateAchievements(exercises, healthMetrics, mentalHealthSessions);
      const recommendations = this.generateRecommendations(healthMetrics, exercises, nutrition);

      // Create report
      const report = await prisma.healthReport.create({
        data: {
          userId,
          reportType,
          periodStart,
          periodEnd,
          weightChange,
          avgCaloriesConsumed,
          avgCaloriesBurned,
          workoutSessionsCompleted: exercises.length,
          avgSleepHours,
          avgMoodRating,
          avgStressLevel,
          achievements,
          recommendations,
          reportData: {
            healthMetricsCount: healthMetrics.length,
            nutritionEntriesCount: nutrition.length,
            exercisesCount: exercises.length,
            mentalHealthSessionsCount: mentalHealthSessions.length,
          },
        },
      });

      res.json({
        success: true,
        message: 'Health report generated successfully',
        data: { report },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getHealthReports(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { reportType, limit = 10 } = req.query;

      const where: any = { userId };
      if (reportType) {
        where.reportType = reportType;
      }

      const reports = await prisma.healthReport.findMany({
        where,
        orderBy: { generatedAt: 'desc' },
        take: parseInt(limit as string),
      });

      res.json({
        success: true,
        data: { reports },
      });
    } catch (error) {
      next(error);
    }
  }

  static async shareReport(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { reportId, healthcareProfessionalId, expiresIn = 30 } = req.body;

      // Verify report belongs to user
      const report = await prisma.healthReport.findFirst({
        where: { id: reportId, userId },
      });

      if (!report) {
        throw new ApiError(404, 'Report not found');
      }

      // Verify healthcare professional exists
      const healthcareProfessional = await prisma.user.findFirst({
        where: { 
          id: healthcareProfessionalId, 
          role: 'HEALTHCARE_PROFESSIONAL',
        },
      });

      if (!healthcareProfessional) {
        throw new ApiError(404, 'Healthcare professional not found');
      }

      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + expiresIn);

      const sharedReport = await prisma.sharedReport.create({
        data: {
          userId,
          healthcareProfessionalId,
          reportId,
          expiresAt,
          accessLevel: 'VIEW',
        },
      });

      res.json({
        success: true,
        message: 'Report shared successfully',
        data: { sharedReport },
      });
    } catch (error) {
      next(error);
    }
  }

  private static generateAchievements(exercises: any[], metrics: any[], sessions: any[]): string[] {
    const achievements: string[] = [];

    if (exercises.length >= 5) {
      achievements.push('Consistent Exercise - Completed 5+ workout sessions');
    }

    if (metrics.some(m => m.sleepHours?.toNumber() >= 8)) {
      achievements.push('Good Sleep Habits - Got 8+ hours of sleep');
    }

    if (sessions.length > 0) {
      achievements.push('Mental Health Awareness - Engaged with mental wellness tools');
    }

    return achievements;
  }

  private static generateRecommendations(metrics: any[], exercises: any[], nutrition: any[]): string[] {
    const recommendations: string[] = [];

    const avgSleep = metrics.length > 0 
      ? metrics.reduce((sum, m) => sum + (m.sleepHours?.toNumber() || 0), 0) / metrics.length
      : 0;

    if (avgSleep < 7) {
      recommendations.push('Focus on getting 7-9 hours of sleep per night for better recovery');
    }

    if (exercises.length < 3) {
      recommendations.push('Try to include at least 3 workout sessions per week');
    }

    const avgStress = metrics.length > 0
      ? metrics.reduce((sum, m) => sum + (m.stressLevel || 0), 0) / metrics.length
      : 0;

    if (avgStress > 6) {
      recommendations.push('Consider stress management techniques like meditation or yoga');
    }

    return recommendations;
  }
}
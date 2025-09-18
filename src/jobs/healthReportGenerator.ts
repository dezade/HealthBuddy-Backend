import cron from 'node-cron';
import { prisma } from '@/config/database';
import { ReportsController } from '@/controllers/reportsController';
import { notificationService } from '@/services/notificationService';
import logger from '@/utils/logger';

class HealthReportGenerator {
  init(): void {
    // Generate weekly reports every Sunday at 9 AM
    cron.schedule('0 9 * * 0', async () => {
      logger.info('Starting weekly health report generation...');
      await this.generateWeeklyReports();
    });

    // Generate monthly reports on the 1st of every month at 9 AM
    cron.schedule('0 9 1 * *', async () => {
      logger.info('Starting monthly health report generation...');
      await this.generateMonthlyReports();
    });

    logger.info('Health report generator cron jobs initialized');
  }

  private async generateWeeklyReports(): Promise<void> {
    try {
      const users = await prisma.user.findMany({
        where: { isEmailVerified: true },
        select: { id: true },
      });

      for (const user of users) {
        try {
          // Check if user has recent activity
          const hasRecentActivity = await this.hasRecentActivity(user.id, 7);
          
          if (hasRecentActivity) {
            // Generate report logic would go here
            // For now, just send notification
            await notificationService.sendReportReady(user.id, 'WEEKLY');
          }
        } catch (error) {
          logger.error(`Failed to generate weekly report for user ${user.id}:`, error);
        }
      }

      logger.info('Weekly health reports generation completed');
    } catch (error) {
      logger.error('Failed to generate weekly health reports:', error);
    }
  }

  private async generateMonthlyReports(): Promise<void> {
    try {
      const users = await prisma.user.findMany({
        where: { isEmailVerified: true },
        select: { id: true },
      });

      for (const user of users) {
        try {
          const hasRecentActivity = await this.hasRecentActivity(user.id, 30);
          
          if (hasRecentActivity) {
            await notificationService.sendReportReady(user.id, 'MONTHLY');
          }
        } catch (error) {
          logger.error(`Failed to generate monthly report for user ${user.id}:`, error);
        }
      }

      logger.info('Monthly health reports generation completed');
    } catch (error) {
      logger.error('Failed to generate monthly health reports:', error);
    }
  }

  private async hasRecentActivity(userId: string, days: number): Promise<boolean> {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const [metrics, nutrition, exercises] = await Promise.all([
      prisma.healthMetric.count({
        where: { userId, createdAt: { gte: since } },
      }),
      prisma.dailyNutrition.count({
        where: { userId, createdAt: { gte: since } },
      }),
      prisma.exerciseActivity.count({
        where: { userId, createdAt: { gte: since } },
      }),
    ]);

    return (metrics + nutrition + exercises) > 0;
  }
}

export const healthReportGenerator = new HealthReportGenerator();
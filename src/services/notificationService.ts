import { prisma } from '@/config/database';
import logger from '@/utils/logger';

interface CreateNotificationData {
  userId: string;
  title: string;
  message: string;
  type: 'REMINDER' | 'ACHIEVEMENT' | 'HEALTH_ALERT' | 'SYSTEM' | 'REPORT_READY';
  actionUrl?: string;
  metadata?: any;
}

class NotificationService {
  async createNotification(data: CreateNotificationData): Promise<void> {
    try {
      await prisma.notification.create({
        data,
      });
      logger.info(`Notification created for user ${data.userId}: ${data.title}`);
    } catch (error) {
      logger.error('Failed to create notification:', error);
    }
  }

  async sendHealthReminder(userId: string): Promise<void> {
    await this.createNotification({
      userId,
      title: 'Daily Health Check',
      message: "Don't forget to log your health metrics for today!",
      type: 'REMINDER',
      actionUrl: '/health/metrics',
    });
  }

  async sendWorkoutReminder(userId: string): Promise<void> {
    await this.createNotification({
      userId,
      title: 'Workout Time!',
      message: 'Time for your scheduled workout session.',
      type: 'REMINDER',
      actionUrl: '/workouts',
    });
  }

  async sendAchievementNotification(userId: string, achievement: string): Promise<void> {
    await this.createNotification({
      userId,
      title: 'Achievement Unlocked! 🎉',
      message: achievement,
      type: 'ACHIEVEMENT',
    });
  }

  async sendReportReady(userId: string, reportType: string): Promise<void> {
    await this.createNotification({
      userId,
      title: 'Health Report Ready',
      message: `Your ${reportType.toLowerCase()} health report is now available.`,
      type: 'REPORT_READY',
      actionUrl: '/reports',
    });
  }
}

export const notificationService = new NotificationService();
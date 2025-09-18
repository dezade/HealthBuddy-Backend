import cron from 'node-cron';
import { prisma } from '@/config/database';
import { notificationService } from '@/services/notificationService';
import logger from '@/utils/logger';

class ReminderScheduler {
  init(): void {
    // Daily health check reminder at 9 AM
    cron.schedule('0 9 * * *', async () => {
      logger.info('Sending daily health check reminders...');
      await this.sendDailyHealthReminders();
    });

    // Workout reminders at 6 PM on weekdays
    cron.schedule('0 18 * * 1-5', async () => {
      logger.info('Sending workout reminders...');
      await this.sendWorkoutReminders();
    });

    logger.info('Reminder scheduler cron jobs initialized');
  }

  private async sendDailyHealthReminders(): Promise<void> {
    try {
      const users = await prisma.user.findMany({
        where: { isEmailVerified: true },
        select: { id: true },
      });

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      for (const user of users) {
        try {
          // Check if user has logged health metrics today
          const hasLoggedToday = await prisma.healthMetric.findFirst({
            where: {
              userId: user.id,
              date: today,
            },
          });

          if (!hasLoggedToday) {
            await notificationService.sendHealthReminder(user.id);
          }
        } catch (error) {
          logger.error(`Failed to send health reminder to user ${user.id}:`, error);
        }
      }
    } catch (error) {
      logger.error('Failed to send daily health reminders:', error);
    }
  }

  private async sendWorkoutReminders(): Promise<void> {
    try {
      const users = await prisma.user.findMany({
        where: { 
          isEmailVerified: true,
          profile: {
            fitnessGoals: {
              hasSome: ['lose_weight', 'gain_muscle', 'improve_endurance'],
            },
          },
        },
        select: { id: true },
      });

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      for (const user of users) {
        try {
          // Check if user has exercised today
          const hasExercisedToday = await prisma.exerciseActivity.findFirst({
            where: {
              userId: user.id,
              date: today,
            },
          });

          if (!hasExercisedToday) {
            await notificationService.sendWorkoutReminder(user.id);
          }
        } catch (error) {
          logger.error(`Failed to send workout reminder to user ${user.id}:`, error);
        }
      }
    } catch (error) {
      logger.error('Failed to send workout reminders:', error);
    }
  }
}

export const reminderScheduler = new ReminderScheduler();
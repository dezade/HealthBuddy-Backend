import { Resend } from 'resend';
import logger from '@/utils/logger';

class EmailService {
  private resend: Resend;

  constructor() {
    if (!process.env.RESEND_API_KEY) {
      throw new Error('RESEND_API_KEY environment variable is required');
    }
    this.resend = new Resend(process.env.RESEND_API_KEY);
  }

  async sendEmail(to: string, subject: string, html: string): Promise<void> {
    try {
      const { data, error } = await this.resend.emails.send({
        from: `${process.env.FROM_NAME || 'HealthBuddy'} <${process.env.FROM_EMAIL}>`,
        to: [to],
        subject,
        html,
      });

      if (error) {
        logger.error('Failed to send email via Resend:', error);
        throw new Error(`Resend error: ${error.message}`);
      }

      logger.info(`Email sent successfully to ${to} via Resend. ID: ${data?.id}`);
    } catch (error) {
      logger.error('Failed to send email:', error);
      throw error;
    }
  }

  async sendVerificationEmail(to: string, token: string): Promise<void> {
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;
    const html = `
      <h2>Welcome to HealthBuddy!</h2>
      <p>Please click the link below to verify your email address:</p>
      <a href="${verificationUrl}" style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Verify Email</a>
      <p>If you didn't create an account, please ignore this email.</p>
    `;
    await this.sendEmail(to, 'Verify Your HealthBuddy Account', html);
  }

  async sendPasswordResetEmail(to: string, token: string): Promise<void> {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
    const html = `
      <h2>Password Reset Request</h2>
      <p>You requested to reset your password. Click the link below to reset it:</p>
      <a href="${resetUrl}" style="background-color: #2196F3; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Reset Password</a>
      <p>This link will expire in 1 hour.</p>
      <p>If you didn't request this, please ignore this email.</p>
    `;
    await this.sendEmail(to, 'Reset Your HealthBuddy Password', html);
  }
}

export const emailService = new EmailService();
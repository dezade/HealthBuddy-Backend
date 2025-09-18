import { PrismaClient } from '@prisma/client';
import logger from '@/utils/logger';

const prisma = new PrismaClient();

async function cleanupExpiredTokens() {
  const now = new Date();
  
  // Clean up expired refresh tokens
  const expiredRefreshTokens = await prisma.refreshToken.deleteMany({
    where: {
      expiresAt: {
        lt: now,
      },
    },
  });

  // Clean up expired password reset tokens
  const expiredPasswordResetTokens = await prisma.passwordResetToken.deleteMany({
    where: {
      expiresAt: {
        lt: now,
      },
    },
  });

  // Clean up expired email verification tokens
  const expiredEmailTokens = await prisma.emailVerificationToken.deleteMany({
    where: {
      expiresAt: {
        lt: now,
      },
    },
  });

  logger.info(`Cleanup completed: 
    - Refresh tokens: ${expiredRefreshTokens.count}
    - Password reset tokens: ${expiredPasswordResetTokens.count}
    - Email verification tokens: ${expiredEmailTokens.count}`);
}

async function main() {
  try {
    await cleanupExpiredTokens();
  } catch (error) {
    logger.error('Cleanup failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main();
}

export { cleanupExpiredTokens };
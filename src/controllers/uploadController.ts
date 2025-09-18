import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '@/middleware/auth';
import { fileService } from '@/services/fileService';
import { prisma } from '@/config/database';
import { ResponseHandler } from '@/utils/responseHandler';

export class UploadController {
  static async uploadProfilePicture(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.file) {
        ResponseHandler.error(res, 'No file uploaded', 400);
        return;
      }

      const userId = req.user!.userId;
      
      // Save file
      const filepath = await fileService.saveFile(req.file, 'profiles');
      const fileUrl = fileService.getFileUrl(filepath);

      // Update user profile picture
      const user = await prisma.user.update({
        where: { id: userId },
        data: { profilePictureUrl: fileUrl },
        select: {
          id: true,
          profilePictureUrl: true,
        },
      });

      ResponseHandler.success(res, { user }, 'Profile picture uploaded successfully');
    } catch (error) {
      next(error);
    }
  }
}
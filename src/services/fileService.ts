import fs from 'fs/promises';
import path from 'path';
import { ApiError } from '@/utils/apiError';
import logger from '@/utils/logger';

class FileService {
  async saveFile(file: Express.Multer.File, subfolder: string = ''): Promise<string> {
    try {
      const uploadDir = path.join(process.env.UPLOAD_PATH || 'uploads', subfolder);
      
      // Ensure directory exists
      await fs.mkdir(uploadDir, { recursive: true });
      
      const filename = `${Date.now()}-${file.originalname}`;
      const filepath = path.join(uploadDir, filename);
      
      await fs.writeFile(filepath, file.buffer);
      
      return path.join(subfolder, filename);
    } catch (error) {
      logger.error('File save error:', error);
      throw new ApiError(500, 'Failed to save file');
    }
  }

  async deleteFile(filepath: string): Promise<void> {
    try {
      const fullPath = path.join(process.env.UPLOAD_PATH || 'uploads', filepath);
      await fs.unlink(fullPath);
    } catch (error) {
      logger.error('File delete error:', error);
      // Don't throw error for file deletion failures
    }
  }

  getFileUrl(filepath: string): string {
    return `${process.env.BACKEND_URL}/uploads/${filepath}`;
  }
}

export const fileService = new FileService();
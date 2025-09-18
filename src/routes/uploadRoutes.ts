import express from 'express';
import { UploadController } from '@/controllers/uploadController';
import { authenticate } from '@/middleware/auth';
import { upload } from '@/middleware/fileUpload';

const router = express.Router();

router.use(authenticate);

router.post('/profile-picture', 
  upload.single('profilePicture'), 
  UploadController.uploadProfilePicture
);

export default router;
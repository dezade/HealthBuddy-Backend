import express from 'express';
import { ReportsController } from '@/controllers/reportsController';
import { authenticate } from '@/middleware/auth';

const router = express.Router();

router.use(authenticate);

router.post('/generate', ReportsController.generateHealthReport);
router.get('/', ReportsController.getHealthReports);
router.post('/share', ReportsController.shareReport);

export default router;
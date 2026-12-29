import { Router } from 'express';
import { screenLeaf, getDiagnosisHistory, getDiagnosisById } from '../controllers/diagnosisController';
import { authenticate, requireRole } from '../middlewares/auth';
import { aiDiagnosisRateLimiter } from '../middlewares/rateLimiter';
import { uploadImage } from '../middlewares/upload';

const router = Router();

router.post('/screen', authenticate, requireRole('farmer', 'admin'), aiDiagnosisRateLimiter, uploadImage.single('image'), screenLeaf);
router.get('/history', authenticate, requireRole('farmer', 'admin'), getDiagnosisHistory);
router.get('/:id', authenticate, requireRole('farmer', 'admin'), getDiagnosisById);

export default router;

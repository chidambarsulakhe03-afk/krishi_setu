import { Router } from 'express';
import { screenLeaf, getDiagnosisHistory, getDiagnosisById } from '../controllers/diagnosisController';
import { authenticate } from '../middlewares/auth';
import { aiDiagnosisRateLimiter } from '../middlewares/rateLimiter';
import { uploadImage } from '../middlewares/upload';

const router = Router();

router.post('/screen', authenticate, aiDiagnosisRateLimiter, uploadImage.single('image'), screenLeaf);
router.get('/history', authenticate, getDiagnosisHistory);
router.get('/:id', authenticate, getDiagnosisById);

export default router;

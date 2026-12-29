import { Router } from 'express';
import { getWeather, getCropReminders } from '../controllers/weatherController';
import { authenticate, requireRole } from '../middlewares/auth';

const router = Router();

router.get('/', getWeather);
router.get('/current', getWeather);
router.get('/reminders', authenticate, requireRole('farmer', 'admin'), getCropReminders);

export default router;

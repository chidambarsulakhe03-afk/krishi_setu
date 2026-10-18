import { Router } from 'express';
import { getWeather, getCropReminders } from '../controllers/weatherController';
import { authenticate } from '../middlewares/auth';

const router = Router();

router.get('/', getWeather);
router.get('/current', getWeather);
router.get('/reminders', authenticate, getCropReminders);

export default router;

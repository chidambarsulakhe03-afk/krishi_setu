import { Router } from 'express';
import { getNotifications, markAsRead, registerFcmToken } from '../controllers/notificationController';
import { authenticate } from '../middlewares/auth';

const router = Router();

router.get('/', authenticate, getNotifications);
router.put('/mark-read', authenticate, markAsRead);
router.post('/fcm-token', authenticate, registerFcmToken);

export default router;

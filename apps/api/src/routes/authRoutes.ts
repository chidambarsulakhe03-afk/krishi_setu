import { Router } from 'express';
import {
  register, login, getMe, updateProfile, checkUniqueId,
  refreshSession, logout, getSessions, revokeSession, revokeAllSessions
} from '../controllers/authController';
import { authenticate } from '../middlewares/auth';
import { authRateLimiter } from '../middlewares/rateLimiter';

const router = Router();

router.post('/register', authRateLimiter, register);
router.get('/unique-id-availability', authRateLimiter, checkUniqueId);
router.post('/login', authRateLimiter, login);
router.post('/refresh', authRateLimiter, refreshSession);
router.post('/logout', logout);
router.get('/me', authenticate, getMe);
router.put('/profile', authenticate, updateProfile);
router.get('/sessions', authenticate, getSessions);
router.delete('/sessions/logout-all', authenticate, revokeAllSessions);
router.delete('/sessions/:id', authenticate, revokeSession);

export default router;

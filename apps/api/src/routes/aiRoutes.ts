import { Router } from 'express';
import { handleFarmingAssistantChat, getAIStatus } from '../controllers/aiController';
import { aiChatRateLimiter } from '../middlewares/rateLimiter';

const router = Router();

router.post('/chat', aiChatRateLimiter, handleFarmingAssistantChat);
router.get('/status', getAIStatus);

export default router;

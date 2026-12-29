import { Router } from 'express';
import { addPlanActivity, addPlanExpense, createCropPlan, getMyCropPlans } from '../controllers/farmManagementController';
import { authenticate, requireRole } from '../middlewares/auth';

const router = Router();
router.use(authenticate, requireRole('farmer'));
router.get('/plans', getMyCropPlans);
router.post('/plans', createCropPlan);
router.post('/plans/:planId/expenses', addPlanExpense);
router.post('/plans/:planId/activities', addPlanActivity);

export default router;

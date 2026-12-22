import { Router } from 'express';
import {
  getPlatformStats,
  getUsers,
  verifyUser,
  getReports,
  updateReportStatus,
  getDoctorApplications,
  reviewDoctorApplication
} from '../controllers/adminController';
import { authenticate, requireRole } from '../middlewares/auth';

const router = Router();

// Only admin allowed for administrative dashboard
router.use(authenticate, requireRole('admin'));

router.get('/stats', getPlatformStats);
router.get('/users', getUsers);
router.put('/users/:id/verify', verifyUser);
router.get('/doctors/applications', getDoctorApplications);
router.put('/doctors/applications/:id', reviewDoctorApplication);
router.get('/reports', getReports);
router.put('/reports/:id', updateReportStatus);

export default router;

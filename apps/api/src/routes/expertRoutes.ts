import { Router } from 'express';
import {
  getExperts,
  getExpertById,
  createOrUpdateProfile,
  bookAppointment,
  getMyAppointments,
  getExpertAppointments,
  updateAppointmentStatus
} from '../controllers/expertController';
import { authenticate, requireRole } from '../middlewares/auth';

const router = Router();

router.get('/', getExperts);
router.get('/appointments/my-appointments', authenticate, requireRole('farmer', 'admin'), getMyAppointments);
router.get('/appointments/expert-appointments', authenticate, requireRole('expert', 'admin'), getExpertAppointments);
router.put('/appointments/:id/status', authenticate, requireRole('expert', 'admin'), updateAppointmentStatus);
router.post('/profile', authenticate, requireRole('expert', 'admin'), createOrUpdateProfile);
router.get('/:id', getExpertById);
router.post('/:id/appointments', authenticate, requireRole('farmer', 'admin'), bookAppointment);

export default router;

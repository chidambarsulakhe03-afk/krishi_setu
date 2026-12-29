import { Router } from 'express';
import {
  getEquipment,
  getEquipmentById,
  createEquipment,
  updateEquipment
} from '../controllers/equipmentController';
import {
  createBooking,
  getMyBookings,
  getOwnerBookings,
  updateBookingStatus
} from '../controllers/bookingController';
import { authenticate, requireRole } from '../middlewares/auth';

const router = Router();

router.get('/', getEquipment);
router.get('/bookings/my-bookings', authenticate, requireRole('farmer', 'admin'), getMyBookings);
router.get('/bookings/owner-bookings', authenticate, requireRole('seller', 'admin'), getOwnerBookings);
router.put('/bookings/:id/status', authenticate, requireRole('farmer', 'seller', 'admin'), updateBookingStatus);
router.get('/:id', getEquipmentById);

router.post('/', authenticate, requireRole('seller', 'admin'), createEquipment);
router.put('/:id', authenticate, requireRole('seller', 'admin'), updateEquipment);
router.post('/:id/bookings', authenticate, requireRole('farmer', 'admin'), createBooking);

export default router;

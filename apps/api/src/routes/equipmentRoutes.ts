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
router.get('/bookings/my-bookings', authenticate, getMyBookings);
router.get('/bookings/owner-bookings', authenticate, requireRole('seller', 'admin'), getOwnerBookings);
router.put('/bookings/:id/status', authenticate, updateBookingStatus);
router.get('/:id', getEquipmentById);

router.post('/', authenticate, requireRole('seller', 'admin'), createEquipment);
router.put('/:id', authenticate, updateEquipment);
router.post('/:id/bookings', authenticate, createBooking);

export default router;

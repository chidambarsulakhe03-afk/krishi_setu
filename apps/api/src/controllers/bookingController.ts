import { Response } from 'express';
import { Booking } from '../models/Booking';
import { Equipment } from '../models/Equipment';
import { Notification } from '../models/Notification';
import { AuthRequest } from '../middlewares/auth';

export const createBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const { equipmentId, startDate, endDate, durationUnits, workLocation, cropType, notes } = req.body;

    if (!equipmentId || !startDate || !endDate || !durationUnits) {
      res.status(400).json({
        success: false,
        error: 'Please specify equipmentId, startDate, endDate, and durationUnits.'
      });
      return;
    }

    const equipment = await Equipment.findById(equipmentId);
    if (!equipment) {
      res.status(404).json({ success: false, error: 'Equipment not found.' });
      return;
    }

    if (equipment.ownerId.toString() === req.user._id.toString()) {
      res.status(400).json({ success: false, error: 'You cannot rent your own machinery.' });
      return;
    }

    const units = Number(durationUnits);
    const totalAmount = units * equipment.rate;

    const booking = new Booking({
      equipmentId: equipment._id,
      equipmentTitle: equipment.title,
      equipmentType: equipment.type,
      ownerId: equipment.ownerId,
      ownerName: equipment.ownerName,
      ownerPhone: equipment.ownerPhone,
      farmerId: req.user._id,
      farmerName: req.user.name,
      farmerPhone: req.user.phone,
      startDate,
      endDate,
      durationUnits: units,
      totalAmount,
      workLocation: workLocation || {
        village: req.user.address.village,
        district: req.user.address.district,
        state: req.user.address.state
      },
      cropType,
      status: 'pending',
      notes
    });

    await booking.save();

    // Increment booking counter
    equipment.totalBookings += 1;
    await equipment.save();

    // Notify machinery owner
    await Notification.create({
      userId: equipment.ownerId,
      title: `Rental Request for ${equipment.title}`,
      message: `${req.user.name} requested rental from ${startDate} to ${endDate}. Total ₹${totalAmount}.`,
      type: 'booking',
      link: '/seller-dashboard'
    });

    res.status(201).json({
      success: true,
      message: 'Rental booking request submitted to equipment owner.',
      data: { booking }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getMyBookings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const bookings = await Booking.find({ farmerId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: { bookings } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getOwnerBookings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const bookings = await Booking.find({ ownerId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: { bookings } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateBookingStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const { status } = req.body;
    if (!['confirmed', 'active', 'completed', 'cancelled'].includes(status)) {
      res.status(400).json({ success: false, error: 'Invalid booking status.' });
      return;
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      res.status(404).json({ success: false, error: 'Booking not found.' });
      return;
    }

    const isOwner = booking.ownerId.toString() === req.user._id.toString();
    const isFarmer = booking.farmerId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');

    if (!isOwner && !isFarmer && !isAdmin) {
      res.status(403).json({ success: false, error: 'Unauthorized to modify this rental booking.' });
      return;
    }

    // Farmer can only cancel
    if (isFarmer && !isOwner && !isAdmin && status !== 'cancelled') {
      res.status(403).json({ success: false, error: 'Farmers can only cancel pending rental bookings.' });
      return;
    }

    booking.status = status;
    await booking.save();

    // Notify farmer if owner updated status
    if (isOwner || isAdmin) {
      await Notification.create({
        userId: booking.farmerId,
        title: `Booking Update: ${booking.equipmentTitle}`,
        message: `Your machinery booking has been marked as ${status.toUpperCase()}.`,
        type: 'booking',
        link: '/equipment/my-bookings'
      });
    }

    res.status(200).json({
      success: true,
      message: `Booking updated to ${status}.`,
      data: { booking }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

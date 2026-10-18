import { Request, Response } from 'express';
import { User } from '../models/User';
import { Product } from '../models/Product';
import { CropListing } from '../models/CropListing';
import { Offer } from '../models/Offer';
import { Equipment } from '../models/Equipment';
import { Booking } from '../models/Booking';
import { ExpertProfile } from '../models/ExpertProfile';
import { Appointment } from '../models/Appointment';
import { Diagnosis } from '../models/Diagnosis';
import { Report } from '../models/Report';
import { Order } from '../models/Order';

export const getPlatformStats = async (_req: Request, res: Response): Promise<void> => {
  try {
    const [
      totalFarmers,
      totalSellers,
      totalBuyers,
      totalExperts,
      totalCropListings,
      totalOffers,
      totalEquipment,
      totalBookings,
      totalOrders,
      totalDiagnoses,
      pendingReports
    ] = await Promise.all([
      User.countDocuments({ roles: 'farmer' }),
      User.countDocuments({ roles: 'seller' }),
      User.countDocuments({ roles: 'buyer' }),
      User.countDocuments({ roles: 'expert' }),
      CropListing.countDocuments(),
      Offer.countDocuments(),
      Equipment.countDocuments(),
      Booking.countDocuments(),
      Order.countDocuments(),
      Diagnosis.countDocuments(),
      Report.countDocuments({ status: 'pending' })
    ]);

    res.status(200).json({
      success: true,
      data: {
        users: {
          farmers: totalFarmers,
          sellers: totalSellers,
          buyers: totalBuyers,
          experts: totalExperts,
          total: totalFarmers + totalSellers + totalBuyers + totalExperts
        },
        marketplaces: {
          cropListings: totalCropListings,
          buyerOffers: totalOffers,
          equipmentRentals: totalEquipment,
          machineryBookings: totalBookings,
          supplyOrders: totalOrders
        },
        aiScreening: {
          totalLeafDiagnoses: totalDiagnoses
        },
        moderation: {
          pendingReports
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const { role, isVerified, search, page = '1', limit = '20' } = req.query;
    const query: any = {};

    if (role && role !== 'all') {
      query.roles = role;
    }

    if (isVerified !== undefined && isVerified !== '') {
      query.isVerified = isVerified === 'true';
    }

    if (search) {
      query.$or = [
        { name: { $regex: String(search), $options: 'i' } },
        { email: { $regex: String(search), $options: 'i' } },
        { phone: { $regex: String(search), $options: 'i' } }
      ];
    }

    const pageNum = Math.max(1, parseInt(String(page), 10));
    const limitNum = Math.max(1, parseInt(String(limit), 10));
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      User.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          total,
          page: pageNum,
          pages: Math.ceil(total / limitNum)
        }
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const verifyUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { isVerified } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404).json({ success: false, error: 'User not found.' });
      return;
    }

    user.isVerified = Boolean(isVerified);
    await user.save();

    // If expert, also verify expert profile
    if (user.roles.includes('expert')) {
      await ExpertProfile.updateOne({ userId: user._id }, { isVerified: Boolean(isVerified) });
    }

    res.status(200).json({
      success: true,
      message: `User verification updated to: ${user.isVerified ? 'VERIFIED' : 'UNVERIFIED'}.`,
      data: { user }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getReports = async (_req: Request, res: Response): Promise<void> => {
  try {
    const reports = await Report.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: { reports } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateReportStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, adminNotes } = req.body;
    const report = await Report.findById(req.params.id);

    if (!report) {
      res.status(404).json({ success: false, error: 'Report not found.' });
      return;
    }

    if (status) report.status = status;
    if (adminNotes) report.adminNotes = adminNotes;
    await report.save();

    res.status(200).json({
      success: true,
      message: 'Report status updated.',
      data: { report }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

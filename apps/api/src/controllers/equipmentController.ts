import { Request, Response } from 'express';
import { Equipment } from '../models/Equipment';
import { AuthRequest } from '../middlewares/auth';

export const getEquipment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { type, district, state, maxRate, pricingType, availableOnly = 'true', page = '1', limit = '12' } = req.query;

    const query: any = {};
    if (availableOnly === 'true') {
      query.isAvailable = true;
    }

    if (type && type !== 'all') {
      query.type = type;
    }

    if (district) {
      query['location.district'] = { $regex: String(district), $options: 'i' };
    }

    if (state) {
      query['location.state'] = { $regex: String(state), $options: 'i' };
    }

    if (pricingType) {
      query.pricingType = pricingType;
    }

    if (maxRate) {
      query.rate = { $lte: Number(maxRate) };
    }

    const pageNum = Math.max(1, parseInt(String(page), 10));
    const limitNum = Math.max(1, parseInt(String(limit), 10));
    const skip = (pageNum - 1) * limitNum;

    const [equipment, total] = await Promise.all([
      Equipment.find(query).sort({ rating: -1, createdAt: -1 }).skip(skip).limit(limitNum),
      Equipment.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      data: {
        equipment,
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

export const getEquipmentById = async (req: Request, res: Response): Promise<void> => {
  try {
    const item = await Equipment.findById(req.params.id);
    if (!item) {
      res.status(404).json({ success: false, error: 'Equipment not found.', code: 'NOT_FOUND' });
      return;
    }
    res.status(200).json({ success: true, data: { equipment: item } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createEquipment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const {
      title,
      type,
      model,
      machineModel,
      horsePower,
      rate,
      pricingType,
      includesOperator,
      fuelCostIncluded,
      location,
      operationalRadiusKm,
      imageUrl,
      cancellationPolicy
    } = req.body;

    const chosenModel = machineModel || model;
    if (!title || !type || !chosenModel || !rate || !imageUrl) {
      res.status(400).json({
        success: false,
        error: 'Please provide title, type, machineModel, rate, and imageUrl.'
      });
      return;
    }

    const newEquipment = new Equipment({
      ownerId: req.user._id,
      ownerName: req.user.name,
      ownerPhone: req.user.phone,
      title,
      type,
      machineModel: chosenModel,
      horsePower: horsePower ? Number(horsePower) : undefined,
      rate: Number(rate),
      pricingType: pricingType || 'hourly',
      includesOperator: includesOperator !== undefined ? Boolean(includesOperator) : true,
      fuelCostIncluded: Boolean(fuelCostIncluded),
      location: location || {
        village: req.user.address.village,
        district: req.user.address.district,
        state: req.user.address.state
      },
      operationalRadiusKm: operationalRadiusKm ? Number(operationalRadiusKm) : 25,
      imageUrl,
      cancellationPolicy: cancellationPolicy || 'Free cancellation up to 24 hours prior to scheduled start.',
      isAvailable: true
    });

    await newEquipment.save();

    res.status(201).json({
      success: true,
      message: 'Farm machinery listed for rent successfully.',
      data: { equipment: newEquipment }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateEquipment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const item = await Equipment.findById(req.params.id);
    if (!item) {
      res.status(404).json({ success: false, error: 'Equipment not found.' });
      return;
    }

    const isOwner = item.ownerId.toString() === req.user._id.toString();
    const isAdmin = req.user.roles.includes('admin');
    if (!isOwner && !isAdmin) {
      res.status(403).json({ success: false, error: 'Unauthorized to edit this machinery listing.' });
      return;
    }

    Object.assign(item, req.body);
    await item.save();

    res.status(200).json({
      success: true,
      message: 'Equipment details updated.',
      data: { equipment: item }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

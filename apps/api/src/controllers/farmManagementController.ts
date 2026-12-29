import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import { CropPlan } from '../models/CropPlan';

const validDate = (value: unknown): value is string => typeof value === 'string' && !Number.isNaN(Date.parse(value));

export const getMyCropPlans = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const plans = await CropPlan.find({ farmerId: req.user?._id }).sort({ sowingDate: -1, createdAt: -1 });
    res.status(200).json({ success: true, data: { plans } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createCropPlan = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }
    const { cropName, season, fieldSizeAcres, sowingDate, expectedHarvestDate, estimatedYieldQuintals, expectedPricePerQuintal } = req.body;
    if (!String(cropName || '').trim() || !['Kharif', 'Rabi', 'Zaid'].includes(season) ||
      !Number.isFinite(Number(fieldSizeAcres)) || Number(fieldSizeAcres) <= 0 ||
      !validDate(sowingDate) || !validDate(expectedHarvestDate) ||
      (estimatedYieldQuintals !== undefined && (!Number.isFinite(Number(estimatedYieldQuintals)) || Number(estimatedYieldQuintals) < 0)) ||
      (expectedPricePerQuintal !== undefined && (!Number.isFinite(Number(expectedPricePerQuintal)) || Number(expectedPricePerQuintal) < 0))) {
      res.status(400).json({ success: false, error: 'Provide a crop, valid season, positive field size, and valid sowing and harvest dates.' });
      return;
    }
    const plan = await CropPlan.create({
      farmerId: req.user._id,
      cropName: String(cropName).trim(),
      season,
      fieldSizeAcres: Number(fieldSizeAcres),
      sowingDate,
      expectedHarvestDate,
      ...(estimatedYieldQuintals !== undefined ? { estimatedYieldQuintals: Number(estimatedYieldQuintals) } : {}),
      ...(expectedPricePerQuintal !== undefined ? { expectedPricePerQuintal: Number(expectedPricePerQuintal) } : {}),
      reminders: [],
      expenses: [],
      activities: []
    });
    res.status(201).json({ success: true, data: { plan } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const addPlanExpense = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { category = 'other', description, amount, date } = req.body;
    const categories = ['seeds', 'fertilizer', 'labour', 'machinery', 'irrigation', 'other'];
    if (!String(description || '').trim() || !categories.includes(category) ||
      !Number.isFinite(Number(amount)) || Number(amount) < 0 || !validDate(date)) {
      res.status(400).json({ success: false, error: 'Provide an expense category, description, non-negative amount, and valid date.' });
      return;
    }
    const plan = await CropPlan.findOne({ _id: req.params.planId, farmerId: req.user?._id });
    if (!plan) {
      res.status(404).json({ success: false, error: 'Crop plan not found.' });
      return;
    }
    plan.expenses.push({ category, description: String(description).trim(), amount: Number(amount), date });
    await plan.save();
    res.status(201).json({ success: true, data: { plan } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const addPlanActivity = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, notes, date } = req.body;
    if (!String(title || '').trim() || !validDate(date)) {
      res.status(400).json({ success: false, error: 'Provide an activity title and valid date.' });
      return;
    }
    const plan = await CropPlan.findOne({ _id: req.params.planId, farmerId: req.user?._id });
    if (!plan) {
      res.status(404).json({ success: false, error: 'Crop plan not found.' });
      return;
    }
    plan.activities.push({ title: String(title).trim(), notes: notes ? String(notes).trim() : undefined, date });
    await plan.save();
    res.status(201).json({ success: true, data: { plan } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

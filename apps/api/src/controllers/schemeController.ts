import { Request, Response } from 'express';
import { Scheme } from '../models/Scheme';

export const getSchemes = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category, search } = req.query;
    const query: any = { isActive: true };

    if (category && category !== 'all') {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { name: { $regex: String(search), $options: 'i' } },
        { code: { $regex: String(search), $options: 'i' } },
        { shortDescription: { $regex: String(search), $options: 'i' } }
      ];
    }

    const schemes = await Scheme.find(query).sort({ code: 1 });
    res.status(200).json({ success: true, data: { schemes } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getSchemeById = async (req: Request, res: Response): Promise<void> => {
  try {
    const scheme = await Scheme.findById(req.params.id);
    if (!scheme) {
      res.status(404).json({ success: false, error: 'Scheme not found.', code: 'NOT_FOUND' });
      return;
    }
    res.status(200).json({ success: true, data: { scheme } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

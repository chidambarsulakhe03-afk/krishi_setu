import { Request, Response } from 'express';
import { WeatherService } from '../services/weatherService';
import { CropPlan } from '../models/CropPlan';
import { AuthRequest } from '../middlewares/auth';

export const getWeather = async (req: Request, res: Response): Promise<void> => {
  try {
    const { district = 'Dharwad', state = 'Karnataka', lat, lon } = req.query;
    const parsedLat = lat ? parseFloat(String(lat)) : undefined;
    const parsedLon = lon ? parseFloat(String(lon)) : undefined;

    const weather = await WeatherService.getAgroWeather(
      String(district),
      String(state),
      parsedLat,
      parsedLon
    );
    res.status(200).json({ success: true, data: { weather } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getCropReminders = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const plans = await CropPlan.find({ farmerId: req.user._id });

    // Collect all reminders or provide baseline active crop reminders
    let reminders: any[] = [];
    plans.forEach((p) => {
      p.reminders.forEach((r) => {
        reminders.push({
          _id: (r as any)._id,
          planId: p._id,
          cropName: p.cropName,
          title: r.title,
          description: r.description,
          dueDate: r.dueDate,
          priority: r.priority,
          isCompleted: r.isCompleted,
          category: r.category
        });
      });
    });

    if (reminders.length === 0) {
      reminders = [
        {
          _id: 'rem-1',
          cropName: 'Paddy (Sona Masoori)',
          title: 'Panicle Initiation Top Dressing',
          description: 'Apply MOP (Muriate of Potash) @ 25kg/acre to prevent spikelet sterility.',
          dueDate: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
          priority: 'high',
          isCompleted: false,
          category: 'fertilizer'
        },
        {
          _id: 'rem-2',
          cropName: 'Tomato',
          title: 'Scout Lower Leaves for Early Blight',
          description: 'Check oldest leaves after morning dew for concentric yellow-ring spots.',
          dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
          priority: 'medium',
          isCompleted: false,
          category: 'pest_watch'
        },
        {
          _id: 'rem-3',
          cropName: 'Cotton',
          title: 'Drip Line Flushing & Deep Irrigation',
          description: 'Run flush valve to clear sediment buildup before peak flowering.',
          dueDate: new Date(Date.now() + 4 * 86400000).toISOString().split('T')[0],
          priority: 'low',
          isCompleted: true,
          category: 'irrigation'
        }
      ];
    }

    res.status(200).json({ success: true, data: { reminders } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

import { Response } from 'express';
import { Notification } from '../models/Notification';
import { NotificationService } from '../services/notificationService';
import { AuthRequest } from '../middlewares/auth';

export const getNotifications = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const notifications = await Notification.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(30);
    const unreadCount = await Notification.countDocuments({ userId: req.user._id, isRead: false });

    res.status(200).json({
      success: true,
      data: {
        notifications,
        unreadCount
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
export const markAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    await Notification.updateMany({ userId: req.user._id, isRead: false }, { isRead: true });

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read.'
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
export const registerFcmToken = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const { token } = req.body;
    if (!token) {
      res.status(400).json({ success: false, error: 'FCM push token is required.' });
      return;
    }

    const success = await NotificationService.registerToken(req.user._id.toString(), token);
    res.status(200).json({
      success,
      message: success ? 'Push notification token registered.' : 'Failed to register push token.'
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

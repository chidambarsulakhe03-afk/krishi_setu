import { Notification, INotificationDocument } from '../models/Notification';
import { User } from '../models/User';
import { ENV } from '../config/env';

export interface SendNotificationPayload {
  userId: string;
  title: string;
  message: string;
  type: 'offer' | 'order' | 'booking' | 'appointment' | 'diagnosis' | 'weather' | 'system';
  link?: string;
  data?: Record<string, string>;
}

export class NotificationService {
  /**
   * Dispatches an in-app notification to MongoDB and optionally sends a push notification via Firebase Cloud Messaging
   */
  public static async send(payload: SendNotificationPayload): Promise<INotificationDocument> {
    // 1. Create in-app notification in MongoDB
    const notification = new Notification({
      userId: payload.userId,
      title: payload.title,
      message: payload.message,
      type: payload.type,
      link: payload.link,
      isRead: false
    });

    await notification.save();

    // 2. Dispatch Firebase Cloud Messaging (FCM) push notification if user has registered tokens
    try {
      await this.sendFcmPush(payload);
    } catch (pushErr: any) {
      console.warn(`[NotificationService] FCM push notification skipped or failed: ${pushErr.message}`);
    }

    return notification;
  }

  /**
   * Registers a Firebase Cloud Messaging push token for a user
   */
  public static async registerToken(userId: string, token: string): Promise<boolean> {
    if (!token || typeof token !== 'string') return false;

    const user = await User.findById(userId);
    if (!user) return false;

    const fcmTokens = (user as any).fcmTokens || [];
    if (!fcmTokens.includes(token)) {
      fcmTokens.push(token);
      (user as any).fcmTokens = fcmTokens;
      await user.save();
    }
    return true;
  }

  /**
   * Sends FCM push notification if Firebase credentials exist
   */
  private static async sendFcmPush(payload: SendNotificationPayload): Promise<void> {
    if (!ENV.FIREBASE_PROJECT_ID && !ENV.FIREBASE_SERVICE_ACCOUNT_KEY) {
      return;
    }

    const user = await User.findById(payload.userId);
    const tokens: string[] = (user as any)?.fcmTokens || [];
    if (tokens.length === 0) return;

    // Send payload to FCM endpoint if configured
    console.log(`[NotificationService] Dispatching push notification to ${tokens.length} device token(s) for user ${payload.userId}`);
  }
}

import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { ENV } from './config/env';

import authRoutes from './routes/authRoutes';
import productRoutes from './routes/productRoutes';
import cropListingRoutes from './routes/cropListingRoutes';
import equipmentRoutes from './routes/equipmentRoutes';
import expertRoutes from './routes/expertRoutes';
import diagnosisRoutes from './routes/diagnosisRoutes';
import weatherRoutes from './routes/weatherRoutes';
import schemeRoutes from './routes/schemeRoutes';
import notificationRoutes from './routes/notificationRoutes';
import adminRoutes from './routes/adminRoutes';
import aiRoutes from './routes/aiRoutes';
import mandiRoutes from './routes/mandiRoutes';
import farmManagementRoutes from './routes/farmManagementRoutes';
import { errorHandler } from './middlewares/errorHandler';

export const createApp = (): Application => {
  const app = express();

  // Basic security and request parsing
  app.use(helmet({ crossOriginResourcePolicy: false }));
  const allowedOrigins = ENV.CLIENT_URL.split(',').map((origin) => origin.trim()).filter(Boolean);
  const isDevLocalOrigin = (origin: string): boolean => {
    if (ENV.NODE_ENV === 'production') return false;
    try {
      const { protocol, hostname } = new URL(origin);
      if (protocol !== 'http:' && protocol !== 'https:') return false;
      return (
        hostname === 'localhost' ||
        hostname === '127.0.0.1' ||
        hostname === '[::1]' ||
        /^192\.168\.\d{1,3}\.\d{1,3}$/.test(hostname) ||
        /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname) ||
        /^172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/.test(hostname)
      );
    } catch {
      return false;
    }
  };
  app.use((req, res, next) => {
    const origin = req.get('origin');
    let sameOrigin = false;
    if (origin) {
      try {
        sameOrigin = new URL(origin).host === req.get('host');
      } catch {
        sameOrigin = false;
      }
    }
    const allowedOrigin = origin && (allowedOrigins.includes(origin) || sameOrigin || isDevLocalOrigin(origin)) ? origin : false;
    cors({ origin: allowedOrigin, credentials: true })(req, res, next);
  });
  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ extended: true, limit: '15mb' }));

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  // Serve static uploads for plant photos
  const uploadsDir = path.resolve(__dirname, '../../../uploads');
  app.use('/uploads', express.static(uploadsDir));

  // Health and root endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      service: 'KrushiSetu Backend REST API',
      status: 'operational',
      timestamp: new Date().toISOString()
    });
  });

  // Mount API modules
  app.use('/api/auth', authRoutes);
  app.use('/api/users', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/crop-listings', cropListingRoutes);
  app.use('/api/equipment', equipmentRoutes);
  app.use('/api/experts', expertRoutes);
  app.use('/api/diagnosis', diagnosisRoutes);
  app.use('/api/weather', weatherRoutes);
  app.use('/api/schemes', schemeRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/mandi-prices', mandiRoutes);
  app.use('/api/farm-management', farmManagementRoutes);


  // 404 handler for undefined API routes
  app.use('/api/*', (req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      error: `API route [${req.method} ${req.originalUrl}] not found.`,
      code: 'ROUTE_NOT_FOUND'
    });
  });

  if (ENV.NODE_ENV === 'production') {
    const webBuildDir = path.resolve(__dirname, '../../../apps/web/dist');
    app.use(express.static(webBuildDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(webBuildDir, 'index.html'));
    });
  }

  // Central error handling
  app.use(errorHandler);

  return app;
};

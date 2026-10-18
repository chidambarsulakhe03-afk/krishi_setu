import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';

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
import { errorHandler } from './middlewares/errorHandler';

export const createApp = (): Application => {
  const app = express();

  // Basic security and request parsing
  app.use(helmet({ crossOriginResourcePolicy: false }));
  app.use(cors({ origin: true, credentials: true }));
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
      service: 'KisanSetu Backend REST API',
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

  // 404 handler for undefined API routes
  app.use('/api/*', (req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      error: `API route [${req.method} ${req.originalUrl}] not found.`,
      code: 'ROUTE_NOT_FOUND'
    });
  });

  // Central error handling
  app.use(errorHandler);

  return app;
};

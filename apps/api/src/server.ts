import type { Request, Response } from 'express';
import { createApp } from './application';
import { connectDB } from './config/db';
import { ENV } from './config/env';
import { User } from './models/User';

const app = createApp();
let initialization: Promise<void> | null = null;

const initializeServices = async (): Promise<void> => {
  if (ENV.NODE_ENV === 'production' && !ENV.JWT_SECRET) {
    throw new Error('JWT_SECRET must be configured in production.');
  }
  if (ENV.NODE_ENV === 'production' && (ENV.USE_LOCAL_DB || ENV.USE_IN_MEMORY_DB || !ENV.MONGODB_URI)) {
    throw new Error('A persistent MONGODB_URI must be configured in production. In-memory storage loses accounts when the service restarts.');
  }

  console.log('Initializing KrushiSetu Backend Services...');
  await connectDB();

  if (ENV.USE_LOCAL_DB || ENV.USE_IN_MEMORY_DB || !ENV.MONGODB_URI) {
    if (await User.estimatedDocumentCount() === 0) {
      const { seedDatabase } = await import('./seeds/seed');
      await seedDatabase();
    } else {
      console.log('Existing local database found; skipping demo seed.');
    }
  }
};

const ensureInitialized = (): Promise<void> => {
  if (!initialization) {
    initialization = initializeServices().catch((error) => {
      initialization = null;
      throw error;
    });
  }
  return initialization;
};

// Vercel invokes the exported handler directly. Keep app.listen for local development.
export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    await ensureInitialized();
    app(req, res);
  } catch (error) {
    console.error('Fatal API initialization error:', error);
    if (!res.headersSent) {
      res.status(500).json({ success: false, error: 'API initialization failed.' });
    }
  }
}

if (process.env.VERCEL !== '1') {
  void ensureInitialized()
    .then(() => {
      const server = app.listen(ENV.PORT, () => {
        console.log(`KrushiSetu REST API server running on port ${ENV.PORT} [${ENV.NODE_ENV}]`);
        console.log(`Health Check: http://localhost:${ENV.PORT}/api/health`);
      });

      const shutdown = () => {
        console.log('\nGracefully shutting down KrushiSetu API server...');
        server.close(() => {
          console.log('HTTP server closed.');
          process.exit(0);
        });
      };

      process.on('SIGINT', shutdown);
      process.on('SIGTERM', shutdown);
    })
    .catch((error) => {
      console.error('Fatal initialization error:', error);
      process.exit(1);
    });
}

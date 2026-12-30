import { createApp } from './application';
import { connectDB } from './config/db';
import { ENV } from './config/env';
import { User } from './models/User';

const startServer = async () => {
  try {
    if (ENV.NODE_ENV === 'production' && !ENV.JWT_SECRET) {
      throw new Error('JWT_SECRET must be configured in production.');
    }
    if (ENV.NODE_ENV === 'production' && (ENV.USE_LOCAL_DB || ENV.USE_IN_MEMORY_DB || !ENV.MONGODB_URI)) {
      throw new Error('A persistent MONGODB_URI must be configured in production. In-memory storage loses accounts when the service restarts.');
    }
    console.log('🌾 Initializing KrushiSetu Backend Services...');
    await connectDB();

    if (ENV.USE_LOCAL_DB || ENV.USE_IN_MEMORY_DB || !ENV.MONGODB_URI) {
      if (await User.estimatedDocumentCount() === 0) {
        const { seedDatabase } = await import('./seeds/seed');
        await seedDatabase();
      } else {
        console.log('Existing local database found; skipping demo seed.');
      }
    }

    const app = createApp();
    const port = ENV.PORT;

    const server = app.listen(port, () => {
      console.log(`🚀 KrushiSetu REST API server running on port ${port} [${ENV.NODE_ENV}]`);
      console.log(`📡 Health Check: http://localhost:${port}/api/health`);
    });

    const shutdown = async () => {
      console.log('\nGracefully shutting down KrushiSetu API server...');
      server.close(() => {
        console.log('HTTP server closed.');
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error: any) {
    console.error('Fatal initialization error:', error);
    process.exit(1);
  }
};

startServer();

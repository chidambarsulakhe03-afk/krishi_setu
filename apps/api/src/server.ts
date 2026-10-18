import { createApp } from './app';
import { connectDB } from './config/db';
import { ENV } from './config/env';

const startServer = async () => {
  try {
    console.log('🌾 Initializing KisanSetu Backend Services...');
    await connectDB();

    const app = createApp();
    const port = ENV.PORT;

    const server = app.listen(port, () => {
      console.log(`🚀 KisanSetu REST API server running on port ${port} [${ENV.NODE_ENV}]`);
      console.log(`📡 Health Check: http://localhost:${port}/api/health`);
    });

    const shutdown = async () => {
      console.log('\nGracefully shutting down KisanSetu API server...');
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

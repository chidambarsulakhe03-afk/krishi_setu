import { app, ensureInitialized } from './bootstrap';
import { ENV } from './config/env';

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

import type { IncomingMessage, ServerResponse } from 'node:http';
import { app, ensureInitialized } from './bootstrap';

const safeInitializationError = (error: unknown): { code: string; message: string } => {
  const message = error instanceof Error ? error.message : '';
  const errorCode = (error as { code?: number | string } | null)?.code;

  if (message.includes('JWT_SECRET')) {
    return { code: 'JWT_CONFIG_MISSING', message: 'Production authentication configuration is incomplete.' };
  }
  if (message.includes('MONGODB_URI')) {
    return { code: 'DATABASE_CONFIG_MISSING', message: 'Production MongoDB configuration is incomplete.' };
  }
  if (errorCode === 18 || errorCode === '18' || /authentication failed/i.test(message)) {
    return { code: 'DATABASE_AUTH_FAILED', message: 'MongoDB rejected the configured database credentials.' };
  }
  if (/MongooseServerSelectionError|MongoNetworkError/.test(error instanceof Error ? error.name : '')) {
    return { code: 'DATABASE_CONNECT_FAILED', message: 'Could not connect to MongoDB. Check Atlas availability, network access, and connection settings.' };
  }
  return { code: 'API_INITIALIZATION_FAILED', message: 'API initialization failed.' };
};

const handler = async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
  try {
    await ensureInitialized();
    app(req as any, res as any);
  } catch (error) {
    console.error('Fatal API initialization error:', error);
    if (!res.headersSent) {
      const safeError = safeInitializationError(error);
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ success: false, code: safeError.code, error: safeError.message }));
    }
  }
};

// This package compiles to CommonJS; Vercel's Express adapter expects module.exports.
export = handler;

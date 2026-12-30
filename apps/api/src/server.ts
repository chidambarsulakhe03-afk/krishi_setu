import type { IncomingMessage, ServerResponse } from 'node:http';
import { app, ensureInitialized } from './bootstrap';

const handler = async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
  try {
    await ensureInitialized();
    app(req as any, res as any);
  } catch (error) {
    console.error('Fatal API initialization error:', error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ success: false, error: 'API initialization failed.' }));
    }
  }
};

// This package compiles to CommonJS; Vercel's Express adapter expects module.exports.
export = handler;

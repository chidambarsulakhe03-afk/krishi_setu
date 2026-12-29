import type { Request, Response } from 'express';
import { createApp } from '../apps/api/src/app';
import { connectDB } from '../apps/api/src/config/db';

const app = createApp();
let databaseConnection: Promise<string> | null = null;

export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    databaseConnection ??= connectDB().catch((error) => {
      databaseConnection = null;
      throw error;
    });
    await databaseConnection;

    // Route Vercel's single function through the original Express API path.
    const requestUrl = new URL(req.url || '/', 'http://vercel.local');
    const rewrittenPath = requestUrl.searchParams.get('__route');
    if (rewrittenPath?.startsWith('/api/')) {
      requestUrl.searchParams.delete('__route');
      req.url = `${rewrittenPath}${requestUrl.search}`;
    }

    app(req, res);
  } catch (error) {
    console.error('[Vercel] API initialization failed:', error);
    res.status(503).json({ success: false, error: 'API service is temporarily unavailable.' });
  }
}

import type { Request, Response } from 'express';
import { app, ensureInitialized } from './bootstrap';

const handler = async (req: Request, res: Response): Promise<void> => {
  try {
    await ensureInitialized();
    app(req, res);
  } catch (error) {
    console.error('Fatal API initialization error:', error);
    if (!res.headersSent) {
      res.status(500).json({ success: false, error: 'API initialization failed.' });
    }
  }
};

// This package compiles to CommonJS; Vercel's Express adapter expects module.exports.
export = handler;

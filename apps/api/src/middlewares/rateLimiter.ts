import { Request, Response, NextFunction } from 'express';

interface RateLimitStore {
  [ip: string]: {
    count: number;
    resetTime: number;
  };
}

export const createRateLimiter = (windowMs: number, maxRequests: number, endpointName = 'Endpoint') => {
  const store: RateLimitStore = {};

  // Periodically clean expired rate limits
  const timer = setInterval(() => {
    const now = Date.now();
    for (const ip in store) {
      if (store[ip].resetTime <= now) {
        delete store[ip];
      }
    }
  }, 60000);
  if (timer.unref) {
    timer.unref();
  }

  return (req: Request, res: Response, next: NextFunction): void => {
    if (process.env.NODE_ENV !== 'production') {
      return next();
    }

    const ip = req.ip || req.socket.remoteAddress || 'unknown-client';
    const now = Date.now();

    if (!store[ip] || store[ip].resetTime <= now) {
      store[ip] = {
        count: 1,
        resetTime: now + windowMs
      };
      return next();
    }

    store[ip].count += 1;

    if (store[ip].count > maxRequests) {
      const waitSeconds = Math.ceil((store[ip].resetTime - now) / 1000);
      res.status(429).json({
        success: false,
        error: `Rate limit reached for ${endpointName}. Too many attempts. Please try again in ${waitSeconds} seconds.`,
        code: 'RATE_LIMIT_EXCEEDED'
      });
      return;
    }

    next();
  };
};

// 5 requests per 5 minutes for auth attempts.
export const authRateLimiter = createRateLimiter(5 * 60 * 1000, 5, 'Authentication');

// 30 scans per 5 minutes for AI Crop Doctor requests
export const aiDiagnosisRateLimiter = createRateLimiter(5 * 60 * 1000, 30, 'AI Crop Doctor');

// 40 questions per 5 minutes for Gemini AI Assistant chat
export const aiChatRateLimiter = createRateLimiter(5 * 60 * 1000, 40, 'Gemini AI Assistant');

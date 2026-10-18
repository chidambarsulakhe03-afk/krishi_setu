import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { ENV } from '../config/env';
import { User, IUserDocument } from '../models/User';

export interface AuthRequest extends Request {
  user?: IUserDocument;
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: 'Authentication required. No Bearer token provided.',
        code: 'AUTH_TOKEN_MISSING'
      });
      return;
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, ENV.JWT_SECRET) as { id: string };

    const user = await User.findById(decoded.id);
    if (!user) {
      res.status(401).json({
        success: false,
        error: 'User associated with this token no longer exists.',
        code: 'USER_NOT_FOUND'
      });
      return;
    }

    req.user = user;
    next();
  } catch (error: any) {
    res.status(401).json({
      success: false,
      error: 'Invalid or expired authentication token.',
      code: 'AUTH_TOKEN_INVALID'
    });
  }
};

export const requireRole = (...allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required before verifying role permissions.',
        code: 'UNAUTHENTICATED'
      });
      return;
    }

    // Admins bypass role restrictions
    if (req.user.roles.includes('admin') || req.user.activeRole === 'admin') {
      return next();
    }

    const hasPermission = allowedRoles.some(
      (r) => req.user?.roles.includes(r as any) || req.user?.activeRole === r
    );

    if (!hasPermission) {
      res.status(403).json({
        success: false,
        error: `Access denied. Operation requires one of the following roles: [${allowedRoles.join(', ')}]`,
        code: 'FORBIDDEN_ROLE'
      });
      return;
    }

    next();
  };
};

export const optionalAuth = async (req: AuthRequest, _res: Response, next: NextFunction): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, ENV.JWT_SECRET) as { id: string };
    const user = await User.findById(decoded.id);
    if (user) {
      req.user = user;
    }
  } catch {
    // Ignore invalid tokens on optional auth
  }
  next();
};

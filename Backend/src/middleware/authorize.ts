// src/middleware/authorize.ts
import { Request, Response, NextFunction, RequestHandler } from 'express';

interface AuthRequest extends Request {
  user?: {
    role: 'user' | 'admin' | 'farmer' | 'veterinarian';
  };
}

export const authorize = (allowedRoles: ('user' | 'admin' | 'farmer' | 'veterinarian')[]): RequestHandler => {
  return (req, res, next) => {
    const user = req.user as { role: 'user' | 'admin' | 'farmer' | 'veterinarian' } | undefined;

    if (!user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    if (!allowedRoles.includes(user.role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    next();
  };
};

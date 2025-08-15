import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Define your JWT payload structure
interface JwtPayload {
  id: number;
  email: string;
  role: 'user' | 'admin';
  iat: number;
  exp: number;
}

// Extend Express Request (only locally here)
interface AuthRequest extends Request {
  user?: JwtPayload;
}

// Auth middleware
export const authenticated = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.split(' ')[1];

  if (!token) {
    res.status(401).json({ message: 'You are not authorized' });
    return;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
    (req as AuthRequest).user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ message: 'Token is expired or invalid' });
  }
};

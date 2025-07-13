import { Request, Response, NextFunction } from 'express';

interface JwtPayload {
  id: number;
  email: string;
  role: 'user' | 'admin';
  iat: number;
  exp: number;
}

export const isAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const user = (req as any).user as JwtPayload;

  if (user?.role !== 'admin') {
    res.status(403).json({ message: 'Forbidden: Admins only' }); // ✅ no return
    return;
  }

  next();
};

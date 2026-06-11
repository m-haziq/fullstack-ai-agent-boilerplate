import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import config from '../config';
import type { UserRole } from './lib/authorize';

interface JwtPayload {
  id: number;
  email: string;
  tenantId: string;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

// Verifies Bearer token and attaches decoded { id, email } to req.user.
// No database call — all needed data is in the JWT payload.
async function jwtCheck(req: Request, res: Response, next: NextFunction): Promise<any> {
  const authHeader = req.headers['authorization'];
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization header missing or malformed' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, config.jwtSecret) as JwtPayload;
    req.user = {
      id: decoded.id,
      email: decoded.email,
      tenantId: decoded.tenantId,
      role: decoded.role,
    };
    next();
  } catch {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
}

export default { jwtCheck };

// Minimal role-based access control for the stable auth foundation.
//
// The authenticated user (decoded from the JWT in middleware.jwtCheck) carries a
// `role`. Generated routes that must be restricted compose `requireRoles(...)`
// AFTER jwtCheck:
//
//   router.delete('/:id', jwtCheck, requireRoles('admin'), handler);
//
// Keep this minimal — there is intentionally no permission matrix.
import { Request, Response, NextFunction } from 'express';

export type UserRole = 'admin' | 'member';

export function requireRoles(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      res.status(403).json({ message: 'Forbidden' });
      return;
    }
    next();
  };
}

export default { requireRoles };

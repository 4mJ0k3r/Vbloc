import { Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';

/**
 * Middleware to restrict access based on user role
 * Usage: router.get('/path', requireAuth, requireRole(['RECRUITER']), controller)
 */
export const requireRole = (allowedRoles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    // Check if user is authenticated
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    // Check if user's role is in the allowed roles
    if (!allowedRoles.includes(req.user.role as Role)) {
      res.status(403).json({ 
        error: 'Forbidden',
        message: `This endpoint requires one of the following roles: ${allowedRoles.join(', ')}`,
        yourRole: req.user.role
      });
      return;
    }

    // User has required role, proceed
    next();
  };
};

/**
 * Shorthand middleware for recruiter-only endpoints
 */
export const requireRecruiter = requireRole(['RECRUITER']);

/**
 * Shorthand middleware for developer-only endpoints
 */
export const requireDeveloper = requireRole(['DEVELOPER']);

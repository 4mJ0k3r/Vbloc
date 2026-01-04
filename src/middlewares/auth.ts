import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { logger } from '../utils/logger';

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: string;
        username: string;
      };
    }
  }
}

/**
 * Middleware that requires authentication
 * Extracts Bearer token, verifies it, and attaches user to req.user
 * Returns 401 on failure
 */
export const requireAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      logger.warn({ 
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        path: req.path 
      }, 'Missing or invalid authorization header');
      
      res.status(401).json({ 
        error: 'Authentication required',
        message: 'Please provide a valid Bearer token' 
      });
      return;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    const payload = verifyToken(token);
    
    // Attach user info to request
    req.user = {
      id: payload.sub,
      role: payload.role,
      username: payload.username
    };

    logger.debug({ 
      userId: payload.sub, 
      username: payload.username,
      path: req.path 
    }, 'User authenticated successfully');
    
    next();
  } catch (error) {
    logger.warn({ 
      error: error instanceof Error ? error.message : 'Unknown error',
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      path: req.path 
    }, 'Authentication failed');
    
    const message = error instanceof Error && error.message === 'Token expired' 
      ? 'Token has expired' 
      : 'Invalid authentication token';
    
    res.status(401).json({ 
      error: 'Authentication failed',
      message 
    });
  }
};

/**
 * Optional authentication middleware
 * Attempts to authenticate but doesn't fail if no token is provided
 * Useful for endpoints that work with or without authentication
 */
export const optionalAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    // If no auth header, continue without authentication
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      logger.debug({ path: req.path }, 'No authentication provided, continuing without auth');
      next();
      return;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    const payload = verifyToken(token);
    
    // Attach user info to request
    req.user = {
      id: payload.sub,
      role: payload.role,
      username: payload.username
    };

    logger.debug({ 
      userId: payload.sub, 
      username: payload.username,
      path: req.path 
    }, 'Optional authentication successful');
    
    next();
  } catch (error) {
    // For optional auth, we log the error but don't block the request
    logger.debug({ 
      error: error instanceof Error ? error.message : 'Unknown error',
      path: req.path 
    }, 'Optional authentication failed, continuing without auth');
    
    // Continue without authentication
    next();
  }
};

// Legacy authenticate function - kept for backward compatibility
// Use requireAuth instead for new code
export const authenticate = requireAuth;

// Placeholder for role-based authorization - to be implemented later
export const authorize = (roles: string[] = []) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // TODO: Implement role checking
    next();
  };
};
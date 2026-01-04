import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

interface RateLimitOptions {
  keyFn: (req: Request) => string;
  max: number;
  windowMs: number;
}

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

// In-memory store for rate limit counters
const rateLimitStore = new Map<string, RateLimitEntry>();

/**
 * Clean up expired entries from the rate limit store
 */
function cleanupExpiredEntries(): void {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now > entry.resetTime) {
      rateLimitStore.delete(key);
    }
  }
}

/**
 * Rate limiting middleware with rolling window
 * @param options - Configuration options for rate limiting
 * @returns Express middleware function
 */
export function rateLimit(options: RateLimitOptions) {
  const { keyFn, max, windowMs } = options;

  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const key = keyFn(req);
      const now = Date.now();
      
      // Clean up expired entries periodically (every 100 requests)
      if (Math.random() < 0.01) {
        cleanupExpiredEntries();
      }

      // Get or create rate limit entry
      let entry = rateLimitStore.get(key);
      
      if (!entry || now > entry.resetTime) {
        // Create new entry or reset expired one
        entry = {
          count: 1,
          resetTime: now + windowMs,
        };
        rateLimitStore.set(key, entry);
        
        logger.debug({ key, count: 1, resetTime: entry.resetTime }, 'Rate limit entry created/reset');
        return next();
      }

      // Increment counter
      entry.count++;
      
      // Check if limit exceeded
      if (entry.count > max) {
        const retryAfterSeconds = Math.ceil((entry.resetTime - now) / 1000);
        
        logger.warn({ 
          key, 
          count: entry.count, 
          max, 
          retryAfterSeconds 
        }, 'Rate limit exceeded');
        
        return res.status(429).json({
          error: {
            code: 'RATE_LIMITED',
            message: 'Too many requests',
            retryAfterSeconds,
          },
        });
      }

      logger.debug({ 
        key, 
        count: entry.count, 
        max, 
        remaining: max - entry.count 
      }, 'Rate limit check passed');
      
      next();
    } catch (error) {
      logger.error({ error }, 'Rate limiting middleware error');
      // Don't block requests on rate limiter errors
      next();
    }
  };
}

/**
 * Pre-configured rate limiter for auth endpoints
 * Uses IP address as key, 10 requests per 10 minutes
 */
export const authRateLimit = rateLimit({
  keyFn: (req: Request) => req.ip || 'unknown',
  max: 10,
  windowMs: 10 * 60 * 1000, // 10 minutes
});
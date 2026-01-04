import * as jwt from 'jsonwebtoken';
import { z } from 'zod';
import { logger } from './logger';

// JWT payload schema for validation
export const JWTPayloadSchema = z.object({
  sub: z.string(),
  role: z.enum(['DEVELOPER', 'RECRUITER']),
  username: z.string(),
  iat: z.number(),
  exp: z.number(),
  iss: z.string(),
  aud: z.string(),
});

export type JWTPayload = z.infer<typeof JWTPayloadSchema>;

// JWT configuration from environment
const getJWTConfig = () => {
  const secret = process.env.JWT_SECRET || 'dev-secret-key-change-in-production';
  const expiresIn = process.env.JWT_EXPIRES_IN || '15m';
  const issuer = process.env.JWT_ISS || 'vbloc';
  const audience = process.env.JWT_AUD || 'vbloc-client';

  // Warn in production if JWT_SECRET is missing
  if (!process.env.JWT_SECRET) {
    if (process.env.NODE_ENV === 'production') {
      logger.error('JWT_SECRET is required in production');
      throw new Error('JWT_SECRET environment variable is required');
    }
    logger.warn('JWT_SECRET not set, using default (development only)');
  }

  return { secret, expiresIn, issuer, audience };
};

/**
 * Sign an access token with user information
 * @param payload - User payload containing sub, role, username
 * @returns Promise<string> - Signed JWT token
 */
export function signToken(payload: {
  sub: string;
  role: 'DEVELOPER' | 'RECRUITER';
  username: string;
}): string {
  try {
    const config = getJWTConfig();
    
    const token = jwt.sign(payload, config.secret as string, {
      expiresIn: config.expiresIn,
      issuer: config.issuer,
      audience: config.audience,
    } as jwt.SignOptions);

    logger.debug({ sub: payload.sub, username: payload.username }, 'Access token signed');
    return token;
  } catch (error) {
    logger.error({ error }, 'Failed to sign access token');
    throw new Error('Token signing failed');
  }
}

/**
 * Verify and decode an access token
 * @param token - JWT token to verify
 * @returns Promise<JWTPayload> - Decoded and validated payload
 */
export function verifyToken(token: string): JWTPayload {
  try {
    const config = getJWTConfig();
    
    const decoded = jwt.verify(token, config.secret as string, {
      issuer: config.issuer,
      audience: config.audience,
    });

    // Validate the payload structure with Zod
    const validationResult = JWTPayloadSchema.safeParse(decoded);
    
    if (!validationResult.success) {
      logger.warn({ 
        issues: validationResult.error.issues,
        decoded 
      }, 'Invalid JWT payload structure');
      throw new Error('Invalid token payload');
    }

    logger.debug({ 
      sub: validationResult.data.sub, 
      username: validationResult.data.username 
    }, 'Access token verified');
    
    return validationResult.data;
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      logger.warn({ error: error.message }, 'JWT verification failed');
      throw new Error('Invalid token');
    }
    
    if (error instanceof jwt.TokenExpiredError) {
      logger.warn({ error: error.message }, 'JWT token expired');
      throw new Error('Token expired');
    }
    
    logger.error({ error }, 'JWT verification error');
    throw new Error('Token verification failed');
  }
}
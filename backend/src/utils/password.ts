import * as argon2 from 'argon2';
import { logger } from './logger';

/**
 * Hash a plain text password using Argon2id
 * @param plainPassword - The plain text password to hash
 * @returns Promise<string> - The hashed password
 */
export async function hashPassword(plainPassword: string): Promise<string> {
  try {
    // Use Argon2id variant for best security
    const hash = await argon2.hash(plainPassword, {
      type: argon2.argon2id,
      memoryCost: 2 ** 16, // 64 MB
      timeCost: 3,         // 3 iterations
      parallelism: 1,      // 1 thread
    });

    logger.debug('Password hashed successfully');
    return hash;
  } catch (error) {
    logger.error({ error }, 'Failed to hash password');
    throw new Error('Password hashing failed');
  }
}

/**
 * Verify a plain text password against a hash
 * @param hash - The stored password hash
 * @param plainPassword - The plain text password to verify
 * @returns Promise<boolean> - True if password matches, false otherwise
 */
export async function verifyPassword(hash: string, plainPassword: string): Promise<boolean> {
  try {
    const isValid = await argon2.verify(hash, plainPassword);
    
    logger.debug({ isValid }, 'Password verification completed');
    return isValid;
  } catch (error) {
    logger.error({ error }, 'Password verification failed');
    return false;
  }
}
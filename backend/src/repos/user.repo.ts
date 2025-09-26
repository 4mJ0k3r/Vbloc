import { PrismaClient, User, Role } from '@prisma/client';
import db from '../db';
import { logger } from '../utils/logger';

// Custom error for unique constraint violations
export class UniqueConstraintError extends Error {
  constructor(
    public field: 'email' | 'username',
    public value: string
  ) {
    super(`${field} '${value}' already exists`);
    this.name = 'UniqueConstraintError';
  }
}

// User creation data interface
export interface CreateUserData {
  email: string;
  username: string;
  passwordHash: string;
  role?: Role;
}

// Safe user data (without sensitive fields)
export type SafeUser = Omit<User, 'passwordHash'>;

/**
 * Find user by email (case-insensitive)
 */
export const findByEmail = async (email: string): Promise<User | null> => {
  try {
    const user = await db.user.findUnique({
      where: {
        email: email.toLowerCase().trim()
      }
    });

    logger.debug({
      email: email.toLowerCase().trim(),
      found: !!user,
      userId: user?.id
    }, 'User lookup by email');

    return user;
  } catch (error) {
    logger.error({
      email: email.toLowerCase().trim(),
      error: error instanceof Error ? error.message : 'Unknown error'
    }, 'Error finding user by email');
    throw error;
  }
};

/**
 * Find user by username (case-insensitive to match registration behavior)
 */
export const findByUsername = async (username: string): Promise<User | null> => {
  try {
    const user = await db.user.findUnique({
      where: {
        username: username.trim().toLowerCase()
      }
    });

    logger.debug({
      username: username.trim().toLowerCase(),
      found: !!user,
      userId: user?.id
    }, 'User lookup by username');

    return user;
  } catch (error) {
    logger.error({
      username: username.trim().toLowerCase(),
      error: error instanceof Error ? error.message : 'Unknown error'
    }, 'Error finding user by username');
    throw error;
  }
};

/**
 * Find user by email or username
 * Both email and username lookups are case-insensitive
 */
export const findByEmailOrUsername = async (identifier: string): Promise<User | null> => {
  try {
    const trimmedIdentifier = identifier.trim();
    
    // Try to find by email first (case-insensitive)
    let user = await findByEmail(trimmedIdentifier);
    
    // If not found by email, try username (case-insensitive)
    if (!user) {
      user = await findByUsername(trimmedIdentifier);
    }

    logger.debug({
      identifier: trimmedIdentifier,
      found: !!user,
      userId: user?.id
    }, 'User lookup by email or username');

    return user;
  } catch (error) {
    logger.error({
      identifier: identifier.trim(),
      error: error instanceof Error ? error.message : 'Unknown error'
    }, 'Error finding user by email or username');
    throw error;
  }
};

/**
 * Create a new user
 * Handles unique constraint violations and surfaces identifiable errors
 */
export const createUser = async (userData: CreateUserData): Promise<User> => {
  try {
    const user = await db.user.create({
      data: {
        email: userData.email.toLowerCase().trim(),
        username: userData.username.trim(),
        passwordHash: userData.passwordHash,
        role: userData.role || 'DEVELOPER'
      }
    });

    logger.info({
      userId: user.id,
      email: user.email,
      username: user.username,
      role: user.role
    }, 'User created successfully');

    return user;
  } catch (error: any) {
    // Handle Prisma unique constraint violations
    if (error.code === 'P2002' && error.meta?.target) {
      const target = error.meta.target;
      
      if (target.includes('email')) {
        logger.warn({
          email: userData.email.toLowerCase().trim()
        }, 'User creation failed: email already exists');
        throw new UniqueConstraintError('email', userData.email.toLowerCase().trim());
      }
      
      if (target.includes('username')) {
        logger.warn({
          username: userData.username.trim()
        }, 'User creation failed: username already exists');
        throw new UniqueConstraintError('username', userData.username.trim());
      }
    }

    logger.error({
      email: userData.email.toLowerCase().trim(),
      username: userData.username.trim(),
      error: error instanceof Error ? error.message : 'Unknown error',
      code: error.code
    }, 'Error creating user');
    
    throw error;
  }
};

/**
 * Get user by ID
 */
export const getById = async (id: string): Promise<User | null> => {
  try {
    const user = await db.user.findUnique({
      where: { id }
    });

    logger.debug({
      userId: id,
      found: !!user
    }, 'User lookup by ID');

    return user;
  } catch (error) {
    logger.error({
      userId: id,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, 'Error finding user by ID');
    throw error;
  }
};

/**
 * Get safe user data (without password hash)
 */
export const getSafeUserById = async (id: string): Promise<SafeUser | null> => {
  try {
    const user = await db.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        createdAt: true,
        updatedAt: true
      }
    });

    logger.debug({
      userId: id,
      found: !!user
    }, 'Safe user lookup by ID');

    return user;
  } catch (error) {
    logger.error({
      userId: id,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, 'Error finding safe user by ID');
    throw error;
  }
};
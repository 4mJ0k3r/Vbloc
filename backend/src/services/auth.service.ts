import { User } from '@prisma/client';
import { hashPassword, verifyPassword } from '../utils/password';
import { signToken } from '../utils/jwt';
import { logger } from '../utils/logger';
import * as userRepo from '../repos/user.repo';
import { UniqueConstraintError } from '../repos/user.repo';

// Auth service error types
export class AuthError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public field?: string
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

// Registration data interface
export interface RegisterData {
  email: string;
  username: string;
  password: string;
}

// Login data interface
export interface LoginData {
  emailOrUsername: string;
  password: string;
}

// Auth response interface
export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    username: string;
    role: string;
    createdAt: Date;
  };
}

// User safe data interface
export interface UserSafeData {
  id: string;
  email: string;
  username: string;
  role: string;
  createdAt: Date;
}

/**
 * Register a new user
 * Normalizes email and username, checks for conflicts, hashes password, creates user, and returns JWT
 */
export const register = async (data: RegisterData): Promise<AuthResponse> => {
  try {
    // Normalize input data
    const email = data.email.trim().toLowerCase();
    const username = data.username.trim().toLowerCase();
    const password = data.password;

    logger.info({
      email,
      username
    }, 'User registration attempt');

    // Check for existing users
    const existingUserByEmail = await userRepo.findByEmail(email);
    if (existingUserByEmail) {
      logger.warn({ email }, 'Registration failed: email already exists');
      throw new AuthError('Email already exists', 409, 'email');
    }

    const existingUserByUsername = await userRepo.findByUsername(username);
    if (existingUserByUsername) {
      logger.warn({ username }, 'Registration failed: username already exists');
      throw new AuthError('Username already exists', 409, 'username');
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user with DEVELOPER role
    const user = await userRepo.createUser({
      email,
      username,
      passwordHash,
      role: 'DEVELOPER'
    });

    // Sign JWT token
    const token = signToken({
      sub: user.id,
      role: user.role as 'DEVELOPER' | 'RECRUITER',
      username: user.username
    });

    logger.info({
      userId: user.id,
      email: user.email,
      username: user.username,
      role: user.role
    }, 'User registered successfully');

    // Return auth response
    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        createdAt: user.createdAt
      }
    };
  } catch (error) {
    // Handle unique constraint errors from repository
    if (error instanceof UniqueConstraintError) {
      throw new AuthError(`${error.field} already exists`, 409, error.field);
    }

    // Re-throw auth errors
    if (error instanceof AuthError) {
      throw error;
    }

    logger.error({
      email: data.email.trim().toLowerCase(),
      username: data.username.trim().toLowerCase(),
      error: error instanceof Error ? error.message : 'Unknown error'
    }, 'Registration error');

    throw new AuthError('Registration failed', 500);
  }
};

/**
 * Login user
 * Finds user by email or username, verifies password, and returns JWT
 */
export const login = async (data: LoginData): Promise<AuthResponse> => {
  try {
    const identifier = data.emailOrUsername.trim();
    const password = data.password;

    // Normalize both email and username to lowercase for case-insensitive matching
    const normalizedIdentifier = identifier.toLowerCase();

    logger.info({
      identifier: normalizedIdentifier
    }, 'User login attempt');

    // Find user by email or username
    const user = await userRepo.findByEmailOrUsername(normalizedIdentifier);

    if (!user) {
      logger.warn({
        identifier: normalizedIdentifier
      }, 'Login failed: user not found');
      throw new AuthError('Invalid credentials', 401);
    }

    // Verify password
    const isValidPassword = await verifyPassword(user.passwordHash, password);
    if (!isValidPassword) {
      logger.warn({
        userId: user.id,
        identifier: normalizedIdentifier
      }, 'Login failed: invalid password');
      throw new AuthError('Invalid credentials', 401);
    }

    // Sign JWT token
    const token = signToken({
      sub: user.id,
      role: user.role as 'DEVELOPER' | 'RECRUITER',
      username: user.username
    });

    logger.info({
      userId: user.id,
      email: user.email,
      username: user.username,
      role: user.role
    }, 'User logged in successfully');

    // Return auth response
    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        createdAt: user.createdAt
      }
    };
  } catch (error) {
    // Re-throw auth errors
    if (error instanceof AuthError) {
      throw error;
    }

    logger.error({
      identifier: data.emailOrUsername.trim(),
      error: error instanceof Error ? error.message : 'Unknown error'
    }, 'Login error');

    throw new AuthError('Login failed', 500);
  }
};

/**
 * Get current user information
 * Loads user by ID and returns safe user data
 */
export const me = async (userId: string): Promise<UserSafeData> => {
  try {
    logger.debug({ userId }, 'Fetching user profile');

    const user = await userRepo.getSafeUserById(userId);

    if (!user) {
      logger.warn({ userId }, 'User profile not found');
      throw new AuthError('User not found', 404);
    }

    logger.debug({
      userId: user.id,
      email: user.email,
      username: user.username
    }, 'User profile fetched successfully');

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
      createdAt: user.createdAt
    };
  } catch (error) {
    // Re-throw auth errors
    if (error instanceof AuthError) {
      throw error;
    }

    logger.error({
      userId,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, 'Error fetching user profile');

    throw new AuthError('Failed to fetch user profile', 500);
  }
};
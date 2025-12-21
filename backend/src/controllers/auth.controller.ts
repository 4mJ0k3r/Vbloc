import { Request, Response, NextFunction } from 'express';
import { RegisterDTOSchema, LoginDTOSchema } from '../types/dtos/auth.dto';
import * as authService from '../services/auth.service';
import { AuthError } from '../services/auth.service';
import { logger } from '../utils/logger';

/**
 * POST /auth/register
 * Register a new user
 */
export const postRegister = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Validate request body with RegisterDTO
    const validationResult = RegisterDTOSchema.safeParse(req.body);
    
    if (!validationResult.success) {
      logger.warn({
        errors: validationResult.error.issues,
        body: req.body,
        ip: req.ip
      }, 'Registration validation failed');
      
      res.status(400).json({
        error: 'Validation failed',
        message: 'Invalid registration data',
        details: validationResult.error.issues
      });
      return;
    }

    const { email, username, password } = validationResult.data;

    logger.info({
      email: email.toLowerCase(),
      username: username.toLowerCase(),
      ip: req.ip
    }, 'Processing user registration');

    // Call auth service to register user
    const result = await authService.register({
      email,
      username,
      password
    });

    logger.info({
      userId: result.user.id,
      email: result.user.email,
      username: result.user.username,
      ip: req.ip
    }, 'User registration successful');

    // Respond with 201 and auth data
    res.status(201).json({
      token: result.token,
      user: result.user
    });
  } catch (error) {
    // Handle auth service errors
    if (error instanceof AuthError) {
      logger.warn({
        error: error.message,
        statusCode: error.statusCode,
        field: error.field,
        ip: req.ip
      }, 'Registration failed');
      
      res.status(error.statusCode).json({
        error: error.message,
        field: error.field
      });
      return;
    }

    // Pass unexpected errors to global error handler
    logger.error({
      error: error instanceof Error ? error.message : 'Unknown error',
      ip: req.ip
    }, 'Unexpected registration error');
    
    next(error);
  }
};

/**
 * POST /auth/login
 * Login user
 */
export const postLogin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Validate request body with LoginDTO
    const validationResult = LoginDTOSchema.safeParse(req.body);
    
    if (!validationResult.success) {
      logger.warn({
        errors: validationResult.error.issues,
        ip: req.ip
      }, 'Login validation failed');
      
      res.status(400).json({
        error: 'Validation failed',
        message: 'Invalid login data',
        details: validationResult.error.issues
      });
      return;
    }

    const { emailOrUsername, password } = validationResult.data;

    logger.info({
      identifier: emailOrUsername.includes('@') ? emailOrUsername.toLowerCase() : emailOrUsername,
      ip: req.ip
    }, 'Processing user login');

    // Call auth service to login user
    const result = await authService.login({
      emailOrUsername,
      password
    });

    logger.info({
      userId: result.user.id,
      email: result.user.email,
      username: result.user.username,
      ip: req.ip
    }, 'User login successful');

    // Respond with 200 and auth data
    res.status(200).json({
      token: result.token,
      user: result.user
    });
  } catch (error) {
    // Handle auth service errors
    if (error instanceof AuthError) {
      logger.warn({
        error: error.message,
        statusCode: error.statusCode,
        ip: req.ip
      }, 'Login failed');
      
      res.status(error.statusCode).json({
        error: error.message
      });
      return;
    }

    // Pass unexpected errors to global error handler
    logger.error({
      error: error instanceof Error ? error.message : 'Unknown error',
      ip: req.ip
    }, 'Unexpected login error');
    
    next(error);
  }
};

/**
 * GET /auth/me
 * Get current user information
 * Requires authentication (req.user is set by requireAuth middleware)
 */
export const getMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // requireAuth middleware ensures req.user exists
    if (!req.user) {
      logger.error({
        ip: req.ip
      }, 'getMe called without authenticated user');
      
      res.status(401).json({
        error: 'Authentication required'
      });
      return;
    }

    logger.debug({
      userId: req.user.id,
      ip: req.ip
    }, 'Fetching user profile');

    // Load user profile from auth service
    const user = await authService.me(req.user.id);

    logger.debug({
      userId: user.id,
      email: user.email,
      username: user.username,
      ip: req.ip
    }, 'User profile fetched successfully');

    // Respond with user data
    res.status(200).json(user);
  } catch (error) {
    // Handle auth service errors
    if (error instanceof AuthError) {
      logger.warn({
        error: error.message,
        statusCode: error.statusCode,
        userId: req.user?.id,
        ip: req.ip
      }, 'Failed to fetch user profile');
      
      res.status(error.statusCode).json({
        error: error.message
      });
      return;
    }

    // Pass unexpected errors to global error handler
    logger.error({
      error: error instanceof Error ? error.message : 'Unknown error',
      userId: req.user?.id,
      ip: req.ip
    }, 'Unexpected error fetching user profile');
    
    next(error);
  }
};

/**
 * POST /auth/logout
 * Logout user (for Bearer tokens, just return success)
 * Requires authentication
 */
export const postLogout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // For Bearer token auth, we don't need to do anything server-side
    // The client should discard the token
    
    logger.info({
      userId: req.user?.id,
      username: req.user?.username,
      ip: req.ip
    }, 'User logout');

    res.status(200).json({
      ok: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    // Pass unexpected errors to global error handler
    logger.error({
      error: error instanceof Error ? error.message : 'Unknown error',
      userId: req.user?.id,
      ip: req.ip
    }, 'Unexpected logout error');
    
    next(error);
  }
};
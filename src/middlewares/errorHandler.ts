import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export interface AppError extends Error {
  statusCode?: number;
  isOperational?: boolean;
}

export const errorHandler = (
  error: AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';
  const isDevelopment = process.env.NODE_ENV === 'development';

  // Use request-specific logger if available, fallback to global logger
  const requestLogger = req.logger || logger;
  
  // Log the error with request ID
  requestLogger.error({
    error: {
      message: error.message,
      stack: error.stack,
      statusCode,
    },
    request: {
      method: req.method,
      url: req.url,
      ip: req.ip,
    },
  }, 'Request error occurred');

  // Standardized error response format
  const errorResponse: any = {
    error: {
      code: error.name || 'INTERNAL_ERROR',
      message: isDevelopment ? message : 'An error occurred',
    }
  };

  // Include stack trace and details only in development
  if (isDevelopment) {
    errorResponse.error.details = {
      stack: error.stack,
      originalMessage: message
    };
  }

  res.status(statusCode).json(errorResponse);
};

process.on('unhandledRejection', (reason: unknown, promise: Promise<unknown>) => {
  logger.error({ reason, promise: promise.toString() }, 'Unhandled Rejection');
  process.exit(1);
});

process.on('uncaughtException', (error: Error) => {
  logger.error({ error }, 'Uncaught Exception');
  process.exit(1);
});
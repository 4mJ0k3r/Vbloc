import pino, { Logger } from 'pino';

const isDevelopment = process.env.NODE_ENV === 'development';

const loggerConfig = isDevelopment
  ? {
      level: 'debug' as const,
      transport: {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'HH:MM:ss Z',
          ignore: 'pid,hostname',
        },
      },
    }
  : {
      level: 'info' as const,
    };

export const logger = pino(loggerConfig);

/**
 * Create a child logger with request ID for request-specific logging
 * @param reqId - Unique request identifier
 * @param additionalContext - Optional additional context to include
 * @returns Child logger instance
 */
export function createRequestLogger(reqId: string, additionalContext?: Record<string, any>): Logger {
  return logger.child({
    reqId,
    ...additionalContext,
  });
}

/**
 * Create a child logger with user context
 * @param userId - User identifier
 * @param additionalContext - Optional additional context to include
 * @returns Child logger instance
 */
export function createUserLogger(userId: string, additionalContext?: Record<string, any>): Logger {
  return logger.child({
    userId,
    ...additionalContext,
  });
}

/**
 * Create a child logger with both request and user context
 * @param reqId - Unique request identifier
 * @param userId - User identifier
 * @param additionalContext - Optional additional context to include
 * @returns Child logger instance
 */
export function createContextLogger(
  reqId: string,
  userId?: string,
  additionalContext?: Record<string, any>
): Logger {
  return logger.child({
    reqId,
    ...(userId && { userId }),
    ...additionalContext,
  });
}

/**
 * Create a child logger for service operations
 * @param service - Service name
 * @param operation - Operation name
 * @param additionalContext - Optional additional context to include
 * @returns Child logger instance
 */
export function createServiceLogger(
  service: string,
  operation: string,
  additionalContext?: Record<string, any>
): Logger {
  return logger.child({
    service,
    operation,
    ...additionalContext,
  });
}

export default logger;
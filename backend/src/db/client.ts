import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';

class DatabaseClient {
  private static instance: PrismaClient;
  private static isShuttingDown = false;

  public static getInstance(): PrismaClient {
    if (!DatabaseClient.instance) {
      DatabaseClient.instance = new PrismaClient({
        log: process.env.NODE_ENV === 'development' 
          ? ['query', 'info', 'warn', 'error'] 
          : ['error'],
      });

      // Setup graceful shutdown handlers
      DatabaseClient.setupShutdownHandlers();
    }

    return DatabaseClient.instance;
  }

  private static setupShutdownHandlers(): void {
    const gracefulShutdown = async (signal: string) => {
      if (DatabaseClient.isShuttingDown) {
        return;
      }

      DatabaseClient.isShuttingDown = true;
      logger.info(`Received ${signal}, shutting down database connection...`);

      try {
        await DatabaseClient.instance.$disconnect();
        logger.info('Database connection closed successfully');
      } catch (error) {
        logger.error({ error }, 'Error closing database connection');
      }
    };

    // Handle different shutdown signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    process.on('beforeExit', () => gracefulShutdown('beforeExit'));
  }

  public static async disconnect(): Promise<void> {
    if (DatabaseClient.instance && !DatabaseClient.isShuttingDown) {
      DatabaseClient.isShuttingDown = true;
      await DatabaseClient.instance.$disconnect();
      logger.info('Database connection manually disconnected');
    }
  }

  public static async connect(): Promise<void> {
    const client = DatabaseClient.getInstance();
    try {
      await client.$connect();
      logger.info('Database connected successfully');
    } catch (error) {
      logger.error({ error }, 'Failed to connect to database');
      throw error;
    }
  }

  public static isConnected(): boolean {
    return !!DatabaseClient.instance && !DatabaseClient.isShuttingDown;
  }
}

// Export the singleton instance
export const prisma = DatabaseClient.getInstance();
export default prisma;

// Export utility functions
export const connectDatabase = DatabaseClient.connect;
export const disconnectDatabase = DatabaseClient.disconnect;
export const isDatabaseConnected = DatabaseClient.isConnected;
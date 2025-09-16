import { PrismaClient } from '@prisma/client';
import { prisma } from './client';
import { logger } from '../utils/logger';

/**
 * Transaction helper that runs a callback function inside a Prisma transaction
 * @param callback Function to execute within the transaction
 * @param options Optional transaction options
 * @returns Promise resolving to the callback result
 */
export async function withTransaction<T>(
  callback: (tx: PrismaClient) => Promise<T>,
  options?: {
    maxWait?: number;
    timeout?: number;
    isolationLevel?: 'ReadUncommitted' | 'ReadCommitted' | 'RepeatableRead' | 'Serializable';
  }
): Promise<T> {
  try {
    logger.debug('Starting database transaction');
    
    const result = await prisma.$transaction(callback, {
      maxWait: options?.maxWait || 5000, // 5 seconds default
      timeout: options?.timeout || 10000, // 10 seconds default
      isolationLevel: options?.isolationLevel,
    });
    
    logger.debug('Database transaction completed successfully');
    return result;
  } catch (error) {
    logger.error({ error }, 'Database transaction failed');
    throw error;
  }
}

/**
 * Convenience function for read-only transactions
 * Uses ReadCommitted isolation level for better performance
 */
export async function withReadTransaction<T>(
  callback: (tx: PrismaClient) => Promise<T>
): Promise<T> {
  return withTransaction(callback, {
    isolationLevel: 'ReadCommitted',
    timeout: 5000, // Shorter timeout for read operations
  });
}

/**
 * Convenience function for write transactions
 * Uses RepeatableRead isolation level for consistency
 */
export async function withWriteTransaction<T>(
  callback: (tx: PrismaClient) => Promise<T>
): Promise<T> {
  return withTransaction(callback, {
    isolationLevel: 'RepeatableRead',
  });
}

/**
 * Type helper for transaction callback functions
 */
export type TransactionCallback<T> = (tx: PrismaClient) => Promise<T>;
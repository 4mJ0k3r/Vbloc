import { PrismaClient, Prisma } from '@prisma/client';
import { prisma } from './client';
import { logger } from '../utils/logger';

/**
 * Transaction helper that runs a callback function inside a Prisma transaction
 */
export async function withTransaction<T>(
  callback: (tx: Prisma.TransactionClient) => Promise<T>, // ✅ use TransactionClient
  options?: {
    isolationLevel?: Prisma.TransactionIsolationLevel;
  }
): Promise<T> {
  try {
    logger.debug('Starting database transaction');

    const result = await prisma.$transaction(
      async (tx) => callback(tx),
      options?.isolationLevel
        ? { isolationLevel: options.isolationLevel }
        : undefined
    );

    logger.debug('Database transaction completed successfully');
    return result;
  } catch (error) {
    logger.error({ error }, 'Database transaction failed');
    throw error;
  }
}

/**
 * Convenience function for read-only transactions
 */
export async function withReadTransaction<T>(
  callback: (tx: Prisma.TransactionClient) => Promise<T>
): Promise<T> {
  return withTransaction(callback, {
    isolationLevel: 'ReadCommitted',
  });
}

/**
 * Convenience function for write transactions
 */
export async function withWriteTransaction<T>(
  callback: (tx: Prisma.TransactionClient) => Promise<T>
): Promise<T> {
  return withTransaction(callback, {
    isolationLevel: 'RepeatableRead',
  });
}

/**
 * Type helper for transaction callback functions
 */
export type TransactionCallback<T> = (tx: Prisma.TransactionClient) => Promise<T>;
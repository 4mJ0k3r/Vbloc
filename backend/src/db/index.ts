// Re-export everything from client for backward compatibility
export { prisma as default, prisma, connectDatabase, disconnectDatabase, isDatabaseConnected } from './client';
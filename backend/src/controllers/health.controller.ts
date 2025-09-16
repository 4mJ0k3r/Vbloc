import { Request, Response } from 'express';
import prisma from '../db';

export const health = async (req: Request, res: Response) => {
  try {
    // Ping database with a simple Prisma call
    await prisma.$queryRaw`SELECT 1`;
    
    res.status(200).json({
      status: 'ok',
      db: 'ok',
      time: new Date().toISOString()
    });
  } catch (error) {
    req.logger?.error({ error }, 'Database health check failed');
    
    res.status(503).json({
      status: 'ok',
      db: 'down',
      time: new Date().toISOString()
    });
  }
};

export const version = (req: Request, res: Response) => {
  res.status(200).json({
    version: '0.1.0',
    commit: process.env.GIT_COMMIT || undefined
  });
};
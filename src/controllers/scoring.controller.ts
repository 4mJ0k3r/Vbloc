import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';
import * as profileService from '../services/profile/core.service';
import * as scoringService from '../ai/scoring.service';
import prisma from '../db';

/**
 * POST /api/scoring/compute
 * Trigger profile scoring
 */
export const computeScore = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { roleTemplateId } = req.body;

    const profile = await profileService.ensureProfile(userId);
    
    const result = await scoringService.scoreProfile(profile.id, roleTemplateId);

    logger.info({ userId, hireableScore: result.hireableScore }, 'Profile scored');

    res.json({
      data: result,
      message: 'Profile scored successfully',
    });
  } catch (error) {
    logger.error({ userId: req.user?.id, error }, 'Failed to compute score');
    next(error);
  }
};

/**
 * GET /api/scoring/radar
 * Get current axis scores (radar chart data)
 */
export const getRadarData = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const profile = await profileService.ensureProfile(userId);
    const axisScores = await scoringService.getAxisScores(profile.id);

    // Get profile for hireable score
    const profileData = await prisma.profile.findUnique({
      where: { id: profile.id },
      select: {
        hireableScore: true,
        lastScoredAt: true,
        targetRoleId: true,
      },
    });

    res.json({
      data: {
        axes: axisScores,
        hireableScore: profileData?.hireableScore || null,
        lastScoredAt: profileData?.lastScoredAt || null,
        targetRoleId: profileData?.targetRoleId || null,
      },
    });
  } catch (error) {
    logger.error({ userId: req.user?.id, error }, 'Failed to get radar data');
    next(error);
  }
};

/**
 * GET /api/scoring/role-templates
 * List available role templates
 */
export const getRoleTemplates = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const templates = await prisma.roleTemplate.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        axes: true,
      },
      orderBy: { name: 'asc' },
    });

    res.json({ data: templates });
  } catch (error) {
    logger.error({ error }, 'Failed to get role templates');
    next(error);
  }
};

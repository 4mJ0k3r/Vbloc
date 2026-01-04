import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { logger } from '../utils/logger';
import * as crmService from '../services/crm.service';
import { CandidateStatus } from '@prisma/client';

// Validation schemas
const SaveCandidateSchema = z.object({
  status: z.enum(['SAVED', 'CONTACTED', 'INTERVIEWING', 'OFFERED', 'HIRED', 'REJECTED', 'ARCHIVED']).optional(),
  notes: z.string().max(5000).optional(),
  tags: z.array(z.string()).optional()
});

const UpdateCandidateSchema = z.object({
  status: z.enum(['SAVED', 'CONTACTED', 'INTERVIEWING', 'OFFERED', 'HIRED', 'REJECTED', 'ARCHIVED']).optional(),
  notes: z.string().max(5000).optional(),
  tags: z.array(z.string()).optional()
});

/**
 * POST /api/crm/saved/:profileId
 * Save a candidate
 */
export const saveCandidate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const recruiterId = req.user?.id;
    if (!recruiterId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { profileId } = req.params;
    if (!profileId) {
      res.status(400).json({ error: 'Profile ID is required' });
      return;
    }

    // Validate request body
    const validation = SaveCandidateSchema.safeParse(req.body);
    if (!validation.success) {
      res.status(400).json({ 
        error: 'Invalid request', 
        details: validation.error.issues 
      });
      return;
    }

    const saved = await crmService.saveCandidate(recruiterId, profileId, validation.data);

    logger.info({ recruiterId, profileId }, 'Candidate saved');

    res.status(201).json({
      data: saved,
      message: 'Candidate saved successfully'
    });
  } catch (error: any) {
    if (error.message === 'Profile not found') {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }
    if (error.message === 'Cannot save private profiles') {
      res.status(403).json({ error: 'This profile is not public and cannot be saved' });
      return;
    }
    logger.error({ userId: req.user?.id, error }, 'Failed to save candidate');
    next(error);
  }
};

/**
 * DELETE /api/crm/saved/:profileId
 * Remove a candidate from saved list
 */
export const unsaveCandidate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const recruiterId = req.user?.id;
    if (!recruiterId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { profileId } = req.params;
    if (!profileId) {
      res.status(400).json({ error: 'Profile ID is required' });
      return;
    }

    await crmService.unsaveCandidate(recruiterId, profileId);

    logger.info({ recruiterId, profileId }, 'Candidate unsaved');

    res.json({ message: 'Candidate removed from saved list' });
  } catch (error: any) {
    if (error.code === 'P2025') { // Prisma "Record to delete does not exist"
      res.status(404).json({ error: 'Candidate not found in your saved list' });
      return;
    }
    logger.error({ userId: req.user?.id, error }, 'Failed to unsave candidate');
    next(error);
  }
};

/**
 * PUT /api/crm/saved/:profileId
 * Update saved candidate (status, notes, tags)
 */
export const updateCandidate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const recruiterId = req.user?.id;
    if (!recruiterId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { profileId } = req.params;
    if (!profileId) {
      res.status(400).json({ error: 'Profile ID is required' });
      return;
    }

    // Validate request body
    const validation = UpdateCandidateSchema.safeParse(req.body);
    if (!validation.success) {
      res.status(400).json({ 
        error: 'Invalid request', 
        details: validation.error.issues 
      });
      return;
    }

    const updated = await crmService.updateSavedCandidate(recruiterId, profileId, validation.data);

    logger.info({ recruiterId, profileId, updates: validation.data }, 'Candidate updated');

    res.json({
      data: updated,
      message: 'Candidate updated successfully'
    });
  } catch (error: any) {
    if (error.code === 'P2025') { // Prisma "Record not found"
      res.status(404).json({ error: 'Candidate not found in your saved list' });
      return;
    }
    logger.error({ userId: req.user?.id, error }, 'Failed to update candidate');
    next(error);
  }
};

/**
 * GET /api/crm/saved
 * Get all saved candidates with optional filters
 */
export const getSavedCandidates = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const recruiterId = req.user?.id;
    if (!recruiterId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const filters: {
      status?: CandidateStatus | undefined;
      tags?: string[] | undefined;
      page: number;
      limit: number;
    } = {
      status: req.query.status as CandidateStatus | undefined,
      tags: req.query.tags ? (req.query.tags as string).split(',') : undefined,
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 20
    };

    const result = await crmService.getSavedCandidates(recruiterId, filters);

    res.json({
      data: result.candidates,
      pagination: result.pagination
    });
  } catch (error) {
    logger.error({ userId: req.user?.id, error }, 'Failed to get saved candidates');
    next(error);
  }
};

/**
 * GET /api/crm/candidate/:profileId
 * Get full details of a saved candidate
 */
export const getCandidateDetails = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const recruiterId = req.user?.id;
    if (!recruiterId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { profileId } = req.params;
    if (!profileId) {
      res.status(400).json({ error: 'Profile ID is required' });
      return;
    }

    const candidate = await crmService.getCandidateDetails(recruiterId, profileId);

    res.json({ data: candidate });
  } catch (error: any) {
    if (error.message === 'Candidate not found in your saved list') {
      res.status(404).json({ error: error.message });
      return;
    }
    logger.error({ userId: req.user?.id, error }, 'Failed to get candidate details');
    next(error);
  }
};

/**
 * GET /api/crm/pipeline
 * Get pipeline view (candidates grouped by status)
 */
export const getPipeline = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const recruiterId = req.user?.id;
    if (!recruiterId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const pipeline = await crmService.getPipelineView(recruiterId);

    res.json({ data: pipeline });
  } catch (error) {
    logger.error({ userId: req.user?.id, error }, 'Failed to get pipeline view');
    next(error);
  }
};

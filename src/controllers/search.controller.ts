import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { logger } from '../utils/logger';
import * as searchService from '../services/search.service';

// Validation schema for search request
const SearchDevelopersSchema = z.object({
  query: z.string().optional(),
  skills: z.array(z.string()).optional(),
  skillsMatchAll: z.boolean().default(false),
  minYearsExp: z.number().int().min(0).optional(),
  maxYearsExp: z.number().int().min(0).optional(),
  location: z.string().optional(),
  remote: z.boolean().optional(),
  roles: z.array(z.string()).optional(),
  minGithubStars: z.number().int().min(0).optional(),
  minLeetcodeSolved: z.number().int().min(0).optional(),
  minCodeforcesRating: z.number().int().min(0).optional(),
  minHireableScore: z.number().int().min(0).max(100).optional(),
  axisFilters: z.array(z.object({
    axisKey: z.string(),
    minScore: z.number().int().min(0).max(100)
  })).optional(),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['hireableScore', 'yearsExperience', 'updatedAt']).default('hireableScore'),
  sortOrder: z.enum(['asc', 'desc']).default('desc')
});

/**
 * POST /api/search/candidates
 * Search for developer candidates
 */
export const searchCandidates = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const recruiterId = req.user?.id;
    if (!recruiterId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Validate request body
    const validation = SearchDevelopersSchema.safeParse(req.body);
    if (!validation.success) {
      res.status(400).json({ 
        error: 'Invalid request', 
        details: validation.error.issues 
      });
      return;
    }

    const filters = validation.data as searchService.CandidateSearchFilters;

    // Perform search
    const results = await searchService.searchDevelopers(filters);

    logger.info({ recruiterId, resultsCount: results.results.length }, 'Search completed');

    res.json({
      data: results.results,
      pagination: results.pagination
    });
  } catch (error) {
    logger.error({ userId: req.user?.id, error }, 'Search failed');
    next(error);
  }
};

/**
 * GET /api/search/suggestions?type=skills|locations
 * Get autocomplete suggestions for search
 */
export const getSuggestions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const type = req.query.type as 'skills' | 'locations';

    if (!type || !['skills', 'locations'].includes(type)) {
      res.status(400).json({ error: 'Invalid type. Must be "skills" or "locations"' });
      return;
    }

    const suggestions = await searchService.getSearchSuggestions(type);

    res.json({ data: suggestions });
  } catch (error) {
    logger.error({ error }, 'Failed to get suggestions');
    next(error);
  }
};

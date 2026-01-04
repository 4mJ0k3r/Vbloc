import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { logger } from '../utils/logger';
import * as syncService from '../services/integrations/sync.service';
import * as profileService from '../services/profile/core.service';

// Validation schemas
const ConnectPlatformSchema = z.object({
  username: z.string().min(1).max(100),
});

/**
 * GET /api/integrations/status
 * Get platform connection status for current user
 */
export const getStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Get or create profile
    const profile = await profileService.ensureProfile(userId);
    const stats = await syncService.getPlatformStats(profile.id);

    res.json({
      data: {
        github: {
          connected: stats?.githubConnected || false,
          username: stats?.githubUsername || null,
          lastSynced: stats?.lastSyncedAt || null,
          stats: stats?.githubConnected ? {
            stars: stats.githubStars,
            repos: stats.githubRepos,
            followers: stats.githubFollowers,
            contributions: stats.githubContribs,
            languages: stats.githubLanguages,
          } : null,
        },
        leetcode: {
          connected: stats?.leetcodeConnected || false,
          username: stats?.leetcodeUsername || null,
          lastSynced: stats?.lastSyncedAt || null,
          stats: stats?.leetcodeConnected ? {
            solved: stats.leetcodeSolved,
            easy: stats.leetcodeEasy,
            medium: stats.leetcodeMedium,
            hard: stats.leetcodeHard,
            ranking: stats.leetcodeRanking,
          } : null,
        },
        codeforces: {
          connected: stats?.codeforcesConnected || false,
          handle: stats?.codeforcesHandle || null,
          lastSynced: stats?.lastSyncedAt || null,
          stats: stats?.codeforcesConnected ? {
            rating: stats.codeforcesRating,
            maxRating: stats.codeforcesMaxRating,
            rank: stats.codeforcesRank,
          } : null,
        },
      },
    });
  } catch (error) {
    logger.error({ userId: req.user?.id, error }, 'Failed to get integration status');
    next(error);
  }
};

/**
 * POST /api/integrations/github/connect
 * Connect GitHub account
 */
export const connectGitHub = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const validation = ConnectPlatformSchema.safeParse(req.body);
    if (!validation.success) {
      res.status(400).json({ error: 'Invalid request', details: validation.error.issues });
      return;
    }

    const profile = await profileService.ensureProfile(userId);
    const stats = await syncService.connectGitHub(profile.id, validation.data.username);

    logger.info({ userId, username: validation.data.username }, 'GitHub connected');

    res.json({ data: stats, message: 'GitHub connected successfully' });
  } catch (error) {
    logger.error({ userId: req.user?.id, error }, 'Failed to connect GitHub');
    next(error);
  }
};

/**
 * POST /api/integrations/leetcode/connect
 * Connect LeetCode account
 */
export const connectLeetCode = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const validation = ConnectPlatformSchema.safeParse(req.body);
    if (!validation.success) {
      res.status(400).json({ error: 'Invalid request', details: validation.error.issues });
      return;
    }

    const profile = await profileService.ensureProfile(userId);
    const stats = await syncService.connectLeetCode(profile.id, validation.data.username);

    logger.info({ userId, username: validation.data.username }, 'LeetCode connected');

    res.json({ data: stats, message: 'LeetCode connected successfully' });
  } catch (error) {
    logger.error({ userId: req.user?.id, error }, 'Failed to connect LeetCode');
    next(error);
  }
};

/**
 * POST /api/integrations/codeforces/connect
 * Connect Codeforces account
 */
export const connectCodeforces = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const validation = ConnectPlatformSchema.safeParse(req.body);
    if (!validation.success) {
      res.status(400).json({ error: 'Invalid request', details: validation.error.issues });
      return;
    }

    const profile = await profileService.ensureProfile(userId);
    const stats = await syncService.connectCodeforces(profile.id, validation.data.username);

    logger.info({ userId, handle: validation.data.username }, 'Codeforces connected');

    res.json({ data: stats, message: 'Codeforces connected successfully' });
  } catch (error) {
    logger.error({ userId: req.user?.id, error }, 'Failed to connect Codeforces');
    next(error);
  }
};

/**
 * DELETE /api/integrations/:platform/disconnect
 * Disconnect a platform
 */
export const disconnectPlatform = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const platform = req.params.platform as 'github' | 'leetcode' | 'codeforces';
    if (!['github', 'leetcode', 'codeforces'].includes(platform)) {
      res.status(400).json({ error: 'Invalid platform' });
      return;
    }

    const profile = await profileService.ensureProfile(userId);
    const stats = await syncService.disconnectPlatform(profile.id, platform);

    logger.info({ userId, platform }, 'Platform disconnected');

    res.json({ data: stats, message: `${platform} disconnected successfully` });
  } catch (error) {
    logger.error({ userId: req.user?.id, error }, 'Failed to disconnect platform');
    next(error);
  }
};

/**
 * POST /api/integrations/github/sync
 * Sync GitHub data
 */
export const syncGitHub = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const profile = await profileService.ensureProfile(userId);
    const result = await syncService.syncGitHub(profile.id);

    if (!result.success) {
      res.status(400).json({ error: result.error });
      return;
    }

    res.json({ data: result.data, message: 'GitHub synced successfully' });
  } catch (error) {
    logger.error({ userId: req.user?.id, error }, 'Failed to sync GitHub');
    next(error);
  }
};

/**
 * POST /api/integrations/leetcode/sync
 * Sync LeetCode data
 */
export const syncLeetCode = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const profile = await profileService.ensureProfile(userId);
    const result = await syncService.syncLeetCode(profile.id);

    if (!result.success) {
      res.status(400).json({ error: result.error });
      return;
    }

    res.json({ data: result.data, message: 'LeetCode synced successfully' });
  } catch (error) {
    logger.error({ userId: req.user?.id, error }, 'Failed to sync LeetCode');
    next(error);
  }
};

/**
 * POST /api/integrations/codeforces/sync
 * Sync Codeforces data
 */
export const syncCodeforces = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const profile = await profileService.ensureProfile(userId);
    const result = await syncService.syncCodeforces(profile.id);

    if (!result.success) {
      res.status(400).json({ error: result.error });
      return;
    }

    res.json({ data: result.data, message: 'Codeforces synced successfully' });
  } catch (error) {
    logger.error({ userId: req.user?.id, error }, 'Failed to sync Codeforces');
    next(error);
  }
};

/**
 * POST /api/integrations/sync-all
 * Sync all connected platforms
 */
export const syncAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const profile = await profileService.ensureProfile(userId);
    const result = await syncService.syncAllPlatforms(profile.id);

    res.json({
      data: result,
      message: 'All platforms synced',
    });
  } catch (error) {
    logger.error({ userId: req.user?.id, error }, 'Failed to sync all platforms');
    next(error);
  }
};

import prisma from '../../db';
import { logger } from '../../utils/logger';
import { fetchGitHubStats, GitHubStats } from './github.service';
import { fetchLeetCodeStats, LeetCodeStats } from './leetcode.service';
import { fetchCodeforcesStats, CodeforcesStats } from './codeforces.service';
import { PlatformStats } from '@prisma/client';

export interface PlatformSyncResult {
  platform: 'github' | 'leetcode' | 'codeforces';
  success: boolean;
  error?: string;
  data?: GitHubStats | LeetCodeStats | CodeforcesStats;
}

export interface SyncAllResult {
  results: PlatformSyncResult[];
  platformStats: PlatformStats;
}

/**
 * Ensure PlatformStats record exists for a profile
 */
async function ensurePlatformStats(profileId: string): Promise<PlatformStats> {
  let stats = await prisma.platformStats.findUnique({
    where: { profileId },
  });

  if (!stats) {
    stats = await prisma.platformStats.create({
      data: { profileId },
    });
  }

  return stats;
}

/**
 * Connect GitHub username to profile
 */
export async function connectGitHub(profileId: string, username: string): Promise<PlatformStats> {
  logger.info({ profileId, username }, 'Connecting GitHub');

  await ensurePlatformStats(profileId);

  return prisma.platformStats.update({
    where: { profileId },
    data: {
      githubUsername: username,
      githubConnected: true,
    },
  });
}

/**
 * Connect LeetCode username to profile
 */
export async function connectLeetCode(profileId: string, username: string): Promise<PlatformStats> {
  logger.info({ profileId, username }, 'Connecting LeetCode');

  await ensurePlatformStats(profileId);

  return prisma.platformStats.update({
    where: { profileId },
    data: {
      leetcodeUsername: username,
      leetcodeConnected: true,
    },
  });
}

/**
 * Connect Codeforces handle to profile
 */
export async function connectCodeforces(profileId: string, handle: string): Promise<PlatformStats> {
  logger.info({ profileId, handle }, 'Connecting Codeforces');

  await ensurePlatformStats(profileId);

  return prisma.platformStats.update({
    where: { profileId },
    data: {
      codeforcesHandle: handle,
      codeforcesConnected: true,
    },
  });
}

/**
 * Disconnect a platform
 */
export async function disconnectPlatform(
  profileId: string,
  platform: 'github' | 'leetcode' | 'codeforces'
): Promise<PlatformStats> {
  logger.info({ profileId, platform }, 'Disconnecting platform');

  const updateData: any = {};

  switch (platform) {
    case 'github':
      updateData.githubUsername = null;
      updateData.githubConnected = false;
      updateData.githubStars = 0;
      updateData.githubRepos = 0;
      updateData.githubFollowers = 0;
      updateData.githubContribs = 0;
      updateData.githubLanguages = null;
      break;
    case 'leetcode':
      updateData.leetcodeUsername = null;
      updateData.leetcodeConnected = false;
      updateData.leetcodeSolved = 0;
      updateData.leetcodeEasy = 0;
      updateData.leetcodeMedium = 0;
      updateData.leetcodeHard = 0;
      updateData.leetcodeRanking = null;
      break;
    case 'codeforces':
      updateData.codeforcesHandle = null;
      updateData.codeforcesConnected = false;
      updateData.codeforcesRating = null;
      updateData.codeforcesMaxRating = null;
      updateData.codeforcesRank = null;
      break;
  }

  return prisma.platformStats.update({
    where: { profileId },
    data: updateData,
  });
}

/**
 * Sync GitHub data
 */
export async function syncGitHub(profileId: string): Promise<PlatformSyncResult> {
  try {
    const stats = await prisma.platformStats.findUnique({
      where: { profileId },
    });

    if (!stats?.githubUsername) {
      return { platform: 'github', success: false, error: 'GitHub not connected' };
    }

    const githubData = await fetchGitHubStats(stats.githubUsername);
    if (!githubData) {
      return { platform: 'github', success: false, error: 'Failed to fetch GitHub data' };
    }

    await prisma.platformStats.update({
      where: { profileId },
      data: {
        githubStars: githubData.stars,
        githubRepos: githubData.repos,
        githubFollowers: githubData.followers,
        githubContribs: githubData.contributions,
        githubLanguages: githubData.languages,
        lastSyncedAt: new Date(),
      },
    });

    return { platform: 'github', success: true, data: githubData };
  } catch (error) {
    logger.error({ profileId, error }, 'GitHub sync failed');
    return { platform: 'github', success: false, error: String(error) };
  }
}

/**
 * Sync LeetCode data
 */
export async function syncLeetCode(profileId: string): Promise<PlatformSyncResult> {
  try {
    const stats = await prisma.platformStats.findUnique({
      where: { profileId },
    });

    if (!stats?.leetcodeUsername) {
      return { platform: 'leetcode', success: false, error: 'LeetCode not connected' };
    }

    const leetcodeData = await fetchLeetCodeStats(stats.leetcodeUsername);
    if (!leetcodeData) {
      return { platform: 'leetcode', success: false, error: 'Failed to fetch LeetCode data' };
    }

    await prisma.platformStats.update({
      where: { profileId },
      data: {
        leetcodeSolved: leetcodeData.totalSolved,
        leetcodeEasy: leetcodeData.easySolved,
        leetcodeMedium: leetcodeData.mediumSolved,
        leetcodeHard: leetcodeData.hardSolved,
        leetcodeRanking: leetcodeData.ranking,
        lastSyncedAt: new Date(),
      },
    });

    return { platform: 'leetcode', success: true, data: leetcodeData };
  } catch (error) {
    logger.error({ profileId, error }, 'LeetCode sync failed');
    return { platform: 'leetcode', success: false, error: String(error) };
  }
}

/**
 * Sync Codeforces data
 */
export async function syncCodeforces(profileId: string): Promise<PlatformSyncResult> {
  try {
    const stats = await prisma.platformStats.findUnique({
      where: { profileId },
    });

    if (!stats?.codeforcesHandle) {
      return { platform: 'codeforces', success: false, error: 'Codeforces not connected' };
    }

    const cfData = await fetchCodeforcesStats(stats.codeforcesHandle);
    if (!cfData) {
      return { platform: 'codeforces', success: false, error: 'Failed to fetch Codeforces data' };
    }

    await prisma.platformStats.update({
      where: { profileId },
      data: {
        codeforcesRating: cfData.rating,
        codeforcesMaxRating: cfData.maxRating,
        codeforcesRank: cfData.rank,
        lastSyncedAt: new Date(),
      },
    });

    return { platform: 'codeforces', success: true, data: cfData };
  } catch (error) {
    logger.error({ profileId, error }, 'Codeforces sync failed');
    return { platform: 'codeforces', success: false, error: String(error) };
  }
}

/**
 * Sync all connected platforms
 */
export async function syncAllPlatforms(profileId: string): Promise<SyncAllResult> {
  logger.info({ profileId }, 'Syncing all platforms');

  const results: PlatformSyncResult[] = [];

  // Get current stats to check what's connected
  const stats = await ensurePlatformStats(profileId);

  // Sync each connected platform
  if (stats.githubConnected) {
    results.push(await syncGitHub(profileId));
  }
  if (stats.leetcodeConnected) {
    results.push(await syncLeetCode(profileId));
  }
  if (stats.codeforcesConnected) {
    results.push(await syncCodeforces(profileId));
  }

  // Get updated stats
  const updatedStats = await prisma.platformStats.findUnique({
    where: { profileId },
  });

  logger.info({ profileId, results }, 'Platform sync completed');

  return {
    results,
    platformStats: updatedStats!,
  };
}

/**
 * Get platform stats for a profile
 */
export async function getPlatformStats(profileId: string): Promise<PlatformStats | null> {
  return prisma.platformStats.findUnique({
    where: { profileId },
  });
}

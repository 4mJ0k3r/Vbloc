import { logger } from '../../utils/logger';

// Codeforces API response types
export interface CodeforcesUser {
  handle: string;
  rating?: number;
  maxRating?: number;
  rank?: string;
  maxRank?: string;
}

export interface CodeforcesStats {
  handle: string;
  rating: number | null;
  maxRating: number | null;
  rank: string | null;
}

const CODEFORCES_API_BASE = 'https://codeforces.com/api';

/**
 * Fetch Codeforces stats for a user
 */
export async function fetchCodeforcesStats(handle: string): Promise<CodeforcesStats | null> {
  try {
    logger.info({ handle }, 'Fetching Codeforces stats');

    const response = await fetch(`${CODEFORCES_API_BASE}/user.info?handles=${handle}`, {
      headers: {
        'User-Agent': 'Vbloc-App',
      },
    });

    if (!response.ok) {
      throw new Error(`Codeforces API error: ${response.status}`);
    }

    const data = await response.json();

    if (data.status !== 'OK' || !data.result || data.result.length === 0) {
      logger.warn({ handle }, 'Codeforces user not found');
      return null;
    }

    const user: CodeforcesUser = data.result[0];

    const stats: CodeforcesStats = {
      handle: user.handle,
      rating: user.rating ?? null,
      maxRating: user.maxRating ?? null,
      rank: user.rank ?? null,
    };

    logger.info({ handle, stats }, 'Codeforces stats fetched successfully');
    return stats;
  } catch (error) {
    logger.error({ handle, error }, 'Failed to fetch Codeforces stats');
    return null;
  }
}

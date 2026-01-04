import { logger } from '../../utils/logger';

// LeetCode GraphQL response types
export interface LeetCodeStats {
  username: string;
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  ranking: number | null;
}

const LEETCODE_GRAPHQL_URL = 'https://leetcode.com/graphql';

const USER_STATS_QUERY = `
  query getUserProfile($username: String!) {
    matchedUser(username: $username) {
      username
      submitStats: submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
        }
      }
      profile {
        ranking
      }
    }
  }
`;

/**
 * Fetch LeetCode stats for a user
 */
export async function fetchLeetCodeStats(username: string): Promise<LeetCodeStats | null> {
  try {
    logger.info({ username }, 'Fetching LeetCode stats');

    const response = await fetch(LEETCODE_GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Vbloc-App',
      },
      body: JSON.stringify({
        query: USER_STATS_QUERY,
        variables: { username },
      }),
    });

    if (!response.ok) {
      throw new Error(`LeetCode API error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.data?.matchedUser) {
      logger.warn({ username }, 'LeetCode user not found');
      return null;
    }

    const user = data.data.matchedUser;
    const submissions = user.submitStats?.acSubmissionNum || [];

    // Parse submission stats by difficulty
    let easySolved = 0;
    let mediumSolved = 0;
    let hardSolved = 0;
    let totalSolved = 0;

    for (const stat of submissions) {
      switch (stat.difficulty) {
        case 'Easy':
          easySolved = stat.count;
          break;
        case 'Medium':
          mediumSolved = stat.count;
          break;
        case 'Hard':
          hardSolved = stat.count;
          break;
        case 'All':
          totalSolved = stat.count;
          break;
      }
    }

    const stats: LeetCodeStats = {
      username: user.username,
      totalSolved,
      easySolved,
      mediumSolved,
      hardSolved,
      ranking: user.profile?.ranking || null,
    };

    logger.info({ username, stats }, 'LeetCode stats fetched successfully');
    return stats;
  } catch (error) {
    logger.error({ username, error }, 'Failed to fetch LeetCode stats');
    return null;
  }
}

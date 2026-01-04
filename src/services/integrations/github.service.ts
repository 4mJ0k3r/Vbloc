import { logger } from '../../utils/logger';

// GitHub API response types
export interface GitHubUser {
  login: string;
  id: number;
  public_repos: number;
  followers: number;
  following: number;
}

export interface GitHubRepo {
  name: string;
  stargazers_count: number;
  language: string | null;
  fork: boolean;
}

export interface GitHubStats {
  username: string;
  repos: number;
  stars: number;
  followers: number;
  contributions: number;
  languages: Record<string, number>; // language -> percentage
}

const GITHUB_API_BASE = 'https://api.github.com';

/**
 * Fetch GitHub user profile
 */
export async function fetchGitHubUser(username: string): Promise<GitHubUser | null> {
  try {
    const response = await fetch(`${GITHUB_API_BASE}/users/${username}`, {
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'Vbloc-App',
        ...(process.env.GITHUB_TOKEN && { 'Authorization': `token ${process.env.GITHUB_TOKEN}` }),
      },
    });

    if (!response.ok) {
      if (response.status === 404) {
        logger.warn({ username }, 'GitHub user not found');
        return null;
      }
      throw new Error(`GitHub API error: ${response.status}`);
    }

    return await response.json() as GitHubUser;
  } catch (error) {
    logger.error({ username, error }, 'Failed to fetch GitHub user');
    throw error;
  }
}

/**
 * Fetch all repositories for a GitHub user
 */
export async function fetchGitHubRepos(username: string): Promise<GitHubRepo[]> {
  try {
    const repos: GitHubRepo[] = [];
    let page = 1;
    const perPage = 100;

    while (true) {
      const response = await fetch(
        `${GITHUB_API_BASE}/users/${username}/repos?per_page=${perPage}&page=${page}&type=owner`,
        {
          headers: {
            'Accept': 'application/vnd.github.v3+json',
            'User-Agent': 'Vbloc-App',
            ...(process.env.GITHUB_TOKEN && { 'Authorization': `token ${process.env.GITHUB_TOKEN}` }),
          },
        }
      );

      if (!response.ok) {
        throw new Error(`GitHub API error: ${response.status}`);
      }

      const pageRepos = await response.json() as GitHubRepo[];
      repos.push(...pageRepos);

      // If we got less than perPage, we've reached the end
      if (pageRepos.length < perPage) break;
      page++;

      // Safety limit
      if (page > 10) break;
    }

    return repos;
  } catch (error) {
    logger.error({ username, error }, 'Failed to fetch GitHub repos');
    throw error;
  }
}

/**
 * Calculate language distribution from repos
 */
function calculateLanguageStats(repos: GitHubRepo[]): Record<string, number> {
  const languageCounts: Record<string, number> = {};
  let totalWithLanguage = 0;

  for (const repo of repos) {
    if (repo.language && !repo.fork) {
      languageCounts[repo.language] = (languageCounts[repo.language] || 0) + 1;
      totalWithLanguage++;
    }
  }

  // Convert to percentages
  const languagePercentages: Record<string, number> = {};
  for (const [lang, count] of Object.entries(languageCounts)) {
    languagePercentages[lang] = Math.round((count / totalWithLanguage) * 100);
  }

  // Sort by percentage and take top 10
  return Object.fromEntries(
    Object.entries(languagePercentages)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
  );
}

/**
 * Fetch complete GitHub stats for a user
 */
export async function fetchGitHubStats(username: string): Promise<GitHubStats | null> {
  try {
    logger.info({ username }, 'Fetching GitHub stats');

    // Fetch user profile
    const user = await fetchGitHubUser(username);
    if (!user) return null;

    // Fetch repos
    const repos = await fetchGitHubRepos(username);

    // Calculate total stars (excluding forks)
    const totalStars = repos
      .filter(r => !r.fork)
      .reduce((sum, r) => sum + r.stargazers_count, 0);

    // Calculate language stats
    const languages = calculateLanguageStats(repos);

    // Note: Contribution count requires authenticated API with specific scopes
    // For now, we'll estimate based on repos
    const contributions = repos.filter(r => !r.fork).length * 50; // rough estimate

    const stats: GitHubStats = {
      username: user.login,
      repos: user.public_repos,
      stars: totalStars,
      followers: user.followers,
      contributions,
      languages,
    };

    logger.info({ username, stats }, 'GitHub stats fetched successfully');
    return stats;
  } catch (error) {
    logger.error({ username, error }, 'Failed to fetch GitHub stats');
    return null;
  }
}

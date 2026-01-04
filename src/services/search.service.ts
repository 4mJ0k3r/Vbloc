import prisma from '../db';
import { logger } from '../utils/logger';
import { Prisma } from '@prisma/client';

// Search filters interface
export interface CandidateSearchFilters {
  // Basic filters
  query?: string | undefined;           // Full-text search on bio/headline
  skills?: string[] | undefined;        // Must have these skills
  skillsMatchAll?: boolean | undefined; // true = AND, false = OR
  minYearsExp?: number | undefined;
  maxYearsExp?: number | undefined;
  location?: string | undefined;        // Partial match
  remote?: boolean | undefined;         // Looking for remote work
  roles?: string[] | undefined;         // Target roles from jobPrefs
  
  // Platform filters
  minGithubStars?: number | undefined;
  minLeetcodeSolved?: number | undefined;
  minCodeforcesRating?: number | undefined;
  
  // AI score filters
  minHireableScore?: number | undefined;
  axisFilters?: {
    axisKey: string;
    minScore: number;
  }[] | undefined;
  
  // Pagination & Sorting
  page?: number | undefined;
  limit?: number | undefined;
  sortBy?: 'hireableScore' | 'yearsExperience' | 'updatedAt' | undefined;
  sortOrder?: 'asc' | 'desc' | undefined;
}

export interface SearchResult {
  profile: any;
  matchScore: number; // Relevance score 0-100
}

export interface PaginatedSearchResults {
  results: SearchResult[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/**
 * Build search query from filters
 */
function buildSearchQuery(filters: CandidateSearchFilters) {
  const where: Prisma.ProfileWhereInput = {
    isPublic: true, // Only search public profiles
  };

  // Full-text search on bio/headline
  if (filters.query) {
    where.OR = [
      { bio: { contains: filters.query, mode: 'insensitive' } },
      { headline: { contains: filters.query, mode: 'insensitive' } },
    ];
  }

  // Skills filter
  if (filters.skills && filters.skills.length > 0) {
    if (filters.skillsMatchAll) {
      // Must have ALL specified skills
      where.AND = filters.skills.map(skillName => ({
        skills: {
          some: {
            name: { contains: skillName, mode: 'insensitive' }
          }
        }
      }));
    } else {
      // Must have ANY of the specified skills
      where.skills = {
        some: {
          name: { in: filters.skills, mode: 'insensitive' }
        }
      };
    }
  }

  // Years of experience filter
  if (filters.minYearsExp !== undefined || filters.maxYearsExp !== undefined) {
    where.yearsExperience = {};
    if (filters.minYearsExp !== undefined) {
      where.yearsExperience.gte = filters.minYearsExp;
    }
    if (filters.maxYearsExp !== undefined) {
      where.yearsExperience.lte = filters.maxYearsExp;
    }
  }

  // Location filter (partial match)
  if (filters.location) {
    where.location = { contains: filters.location, mode: 'insensitive' };
  }

  // Hireable score filter
  if (filters.minHireableScore !== undefined) {
    where.hireableScore = { gte: filters.minHireableScore };
  }

  // Platform stats filters
  if (filters.minGithubStars || filters.minLeetcodeSolved || filters.minCodeforcesRating) {
    where.platformStats = {};

    if (filters.minGithubStars) {
      where.platformStats.githubStars = { gte: filters.minGithubStars };
    }
    if (filters.minLeetcodeSolved) {
      where.platformStats.leetcodeSolved = { gte: filters.minLeetcodeSolved };
    }
    if (filters.minCodeforcesRating) {
      where.platformStats.codeforcesRating = { gte: filters.minCodeforcesRating };
    }
  }

  // Axis score filters (for specific skill dimensions)
  if (filters.axisFilters && filters.axisFilters.length > 0) {
    where.axisScores = {
      some: {
        OR: filters.axisFilters.map(filter => ({
          axisKey: filter.axisKey,
          score: { gte: filter.minScore }
        }))
      }
    };
  }

  return where;
}

/**
 * Calculate match/relevance score for a profile
 */
function calculateMatchScore(profile: any, filters: CandidateSearchFilters): number {
  let score = 50; // Base score

  // Boost for hireable score
  if (profile.hireableScore) {
    score += profile.hireableScore * 0.3; // Up to +30 points
  }

  // Boost for skill matches
  if (filters.skills && profile.skills) {
    const matchedSkills = profile.skills.filter((s: any) => 
      filters.skills!.some(filterSkill => 
        s.name.toLowerCase().includes(filterSkill.toLowerCase())
      )
    );
    score += matchedSkills.length * 5; // +5 per matched skill
  }

  // Boost for platform stats
  if (profile.platformStats) {
    if (profile.platformStats.githubStars > 50) score += 10;
    if (profile.platformStats.leetcodeSolved > 100) score += 10;
    if (profile.platformStats.codeforcesRating && profile.platformStats.codeforcesRating > 1600) score += 10;
  }

  // Boost for recent activity
  const daysSinceUpdate = (Date.now() - new Date(profile.updatedAt).getTime()) / (1000 * 60 * 60 * 24);
  if (daysSinceUpdate < 30) score += 5;

  return Math.min(100, Math.round(score));
}

/**
 * Search for developer candidates with filters
 */
export async function searchDevelopers(
  filters: CandidateSearchFilters
): Promise<PaginatedSearchResults> {
  const page = filters.page || 1;
  const limit = Math.min(filters.limit || 20, 100); // Max 100 per page
  const skip = (page - 1) * limit;

  logger.info({ filters }, 'Searching developers');

  // Build where clause
  const where = buildSearchQuery(filters);

  // Determine sort order
  let orderBy: Prisma.ProfileOrderByWithRelationInput = {};
  const sortBy = filters.sortBy || 'hireableScore';
  const sortOrder = filters.sortOrder || 'desc';

  switch (sortBy) {
    case 'hireableScore':
      orderBy = { hireableScore: sortOrder };
      break;
    case 'yearsExperience':
      orderBy = { yearsExperience: sortOrder };
      break;
    case 'updatedAt':
      orderBy = { updatedAt: sortOrder };
      break;
  }

  // Execute search
  const [profiles, total] = await Promise.all([
    prisma.profile.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        user: {
          select: {
            username: true,
            email: false, // Don't expose email in search
          }
        },
        skills: true,
        experiences: {
          orderBy: { startDate: 'desc' },
          take: 3 // Only latest 3
        },
        projects: {
          take: 3 // Only top 3
        },
        platformStats: true,
        axisScores: {
          orderBy: { score: 'desc' },
          take: 10 // Top 10 axis scores
        }
      }
    }),
    prisma.profile.count({ where })
  ]);

  // Calculate match scores and build results
  const results: SearchResult[] = profiles.map(profile => ({
    profile,
    matchScore: calculateMatchScore(profile, filters)
  }));

  // Sort by match score if using full-text search
  if (filters.query) {
    results.sort((a, b) => b.matchScore - a.matchScore);
  }

  logger.info({ total, returned: results.length }, 'Search completed');

  return {
    results,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

/**
 * Get suggestions for autocomplete (skills, locations)
 */
export async function getSearchSuggestions(type: 'skills' | 'locations'): Promise<string[]> {
  if (type === 'skills') {
    const skills = await prisma.skill.groupBy({
      by: ['name'],
      _count: true,
      orderBy: {
        _count: {
          name: 'desc'
        }
      },
      take: 50 // Top 50 skills
    });
    return skills.map(s => s.name);
  }

  if (type === 'locations') {
    const locations = await prisma.profile.findMany({
      where: {
        location: { not: null },
        isPublic: true
      },
      select: { location: true },
      distinct: ['location'],
      take: 50
    });
    return locations.map(l => l.location!).filter(Boolean);
  }

  return [];
}

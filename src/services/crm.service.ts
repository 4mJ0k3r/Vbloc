import prisma from '../db';
import { logger } from '../utils/logger';
import { CandidateStatus } from '@prisma/client';

export interface SaveCandidateData {
  status?: CandidateStatus | undefined;
  notes?: string | undefined;
  tags?: string[] | undefined;
}

export interface UpdateCandidateData {
  status?: CandidateStatus | undefined;
  notes?: string | undefined;
  tags?: string[] | undefined;
}

/**
 * Save a candidate to recruiter's CRM
 */
export async function saveCandidate(
  recruiterId: string,
  profileId: string,
  data: SaveCandidateData = {}
): Promise<any> {
  logger.info({ recruiterId, profileId }, 'Saving candidate');

  // Check if profile exists and is public
  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    select: { isPublic: true }
  });

  if (!profile) {
    throw new Error('Profile not found');
  }

  if (!profile.isPublic) {
    throw new Error('Cannot save private profiles');
  }

  // Build update data object
  const updateData: any = {
    updatedAt: new Date()
  };
  if (data.status) updateData.status = data.status;
  if (data.notes !== undefined) updateData.notes = data.notes;
  if (data.tags) updateData.tags = data.tags;

  // Build create data object
  const createData: any = {
    recruiterId,
    profileId,
    status: data.status || 'SAVED'
  };
  if (data.notes !== undefined) createData.notes = data.notes;
  if (data.tags) createData.tags = data.tags;

  // Upsert saved candidate
  const saved = await prisma.savedCandidate.upsert({
    where: {
      recruiterId_profileId: {
        recruiterId,
        profileId
      }
    },
    update: updateData,
    create: createData,
    include: {
      profile: {
        include: {
          user: {
            select: {
              username: true
            }
          }
        }
      }
    }
  });

  logger.info({ recruiterId, profileId, status: saved.status }, 'Candidate saved');

  return saved;
}

/**
 * Remove a candidate from recruiter's CRM
 */
export async function unsaveCandidate(
  recruiterId: string,
  profileId: string
): Promise<void> {
  logger.info({ recruiterId, profileId }, 'Unsaving candidate');

  await prisma.savedCandidate.delete({
    where: {
      recruiterId_profileId: {
        recruiterId,
        profileId
      }
    }
  });

  logger.info({ recruiterId, profileId }, 'Candidate unsaved');
}

/**
 * Update saved candidate details
 */
export async function updateSavedCandidate(
  recruiterId: string,
  profileId: string,
  data: UpdateCandidateData
): Promise<any> {
  logger.info({ recruiterId, profileId, data }, 'Updating saved candidate');

  // Build update data object
  const updateData: any = {
    updatedAt: new Date()
  };
  if (data.status) updateData.status = data.status;
  if (data.notes !== undefined) updateData.notes = data.notes;
  if (data.tags) updateData.tags = data.tags;

  const updated = await prisma.savedCandidate.update({
    where: {
      recruiterId_profileId: {
        recruiterId,
        profileId
      }
    },
    data: updateData,
    include: {
      profile: {
        include: {
          user: {
            select: {
              username: true
            }
          }
        }
      }
    }
  });

  logger.info({ recruiterId, profileId }, 'Candidate updated');

  return updated;
}

/**
 * Get all saved candidates for a recruiter
 */
export async function getSavedCandidates(
  recruiterId: string,
  filters?: {
    status?: CandidateStatus | undefined;
    tags?: string[] | undefined;
    page?: number | undefined;
    limit?: number | undefined;
  }
): Promise<any> {
  const page = filters?.page || 1;
  const limit = Math.min(filters?.limit || 20, 100);
  const skip = (page - 1) * limit;

  logger.info({ recruiterId, filters }, 'Fetching saved candidates');

  const where: any = { recruiterId };

  if (filters?.status) {
    where.status = filters.status;
  }

  // Filter by tags if provided
  // Note: This is a simplified approach. For production, consider using PostgreSQL array contains
  if (filters?.tags && filters.tags.length > 0) {
    where.tags = {
      path: '$',
      array_contains: filters.tags
    };
  }

  const [candidates, total] = await Promise.all([
    prisma.savedCandidate.findMany({
      where,
      skip,
      take: limit,
      orderBy: { addedAt: 'desc' },
      include: {
        profile: {
          include: {
            user: {
              select: {
                username: true
              }
            },
            skills: true,
            platformStats: true,
            axisScores: {
              orderBy: { score: 'desc' },
              take: 5
            }
          }
        }
      }
    }),
    prisma.savedCandidate.count({ where })
  ]);

  logger.info({ total, returned: candidates.length }, 'Saved candidates fetched');

  return {
    candidates,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

/**
 * Get saved candidate by ID (full details)
 */
export async function getCandidateDetails(
  recruiterId: string,
  profileId: string
): Promise<any> {
  logger.info({ recruiterId, profileId }, 'Fetching candidate details');

  const saved = await prisma.savedCandidate.findUnique({
    where: {
      recruiterId_profileId: {
        recruiterId,
        profileId
      }
    },
    include: {
      profile: {
        include: {
          user: {
            select: {
              username: true,
              createdAt: true
            }
          },
          skills: true,
          experiences: {
            orderBy: { startDate: 'desc' }
          },
          projects: true,
          education: true,
          platformStats: true,
          axisScores: {
            orderBy: { score: 'desc' }
          }
        }
      }
    }
  });

  if (!saved) {
    throw new Error('Candidate not found in your saved list');
  }

  return saved;
}

/**
 * Get pipeline view (candidates grouped by status)
 */
export async function getPipelineView(recruiterId: string): Promise<any> {
  logger.info({ recruiterId }, 'Fetching pipeline view');

  const candidates = await prisma.savedCandidate.findMany({
    where: { recruiterId },
    include: {
      profile: {
        include: {
          user: {
            select: {
              username: true
            }
          },
          skills: {
            take: 5
          }
        }
      }
    },
    orderBy: { updatedAt: 'desc' }
  });

  // Group by status
  const pipeline: Record<CandidateStatus, any[]> = {
    SAVED: [],
    CONTACTED: [],
    INTERVIEWING: [],
    OFFERED: [],
    HIRED: [],
    REJECTED: [],
    ARCHIVED: []
  };

  for (const candidate of candidates) {
    pipeline[candidate.status].push(candidate);
  }

  // Calculate stats
  const stats = {
    total: candidates.length,
    byStatus: Object.entries(pipeline).map(([status, items]) => ({
      status,
      count: items.length
    }))
  };

  logger.info({ stats }, 'Pipeline view fetched');

  return {
    pipeline,
    stats
  };
}

/**
 * Check if a profile is saved by recruiter
 */
export async function isCandidateSaved(
  recruiterId: string,
  profileId: string
): Promise<boolean> {
  const saved = await prisma.savedCandidate.findUnique({
    where: {
      recruiterId_profileId: {
        recruiterId,
        profileId
      }
    }
  });

  return !!saved;
}

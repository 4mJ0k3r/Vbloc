import prisma from '../../db';
import { logger } from '../../utils/logger';
import { PublicProfileDTO } from '../../types/dtos/profile.dto';
import { ProfileNotFoundError, ProfileAccessDeniedError, createProfileError } from './errors';
import { serializeDates, sanitizeForPublic, isProfilePublicReady } from './utils';

/**
 * Get public profile by username
 */
export async function getPublicByUsername(username: string): Promise<PublicProfileDTO> {
  try {
    logger.debug({ username }, 'Fetching public profile');

    const user = await prisma.user.findUnique({
      where: { username: username.toLowerCase() },
      include: {
        profile: {
          include: {
            skills: {
              orderBy: { name: 'asc' }
            },
            experiences: {
              orderBy: { startDate: 'desc' }
            },
            projects: {
              orderBy: { createdAt: 'desc' }
            },
            education: {
              orderBy: { startYear: 'desc' }
            }
          }
        }
      }
    });

    if (!user || !user.profile) {
      logger.warn({ username }, 'User or profile not found');
      throw new ProfileNotFoundError(username);
    }

    if (!user.profile.isPublic) {
      logger.warn({ username }, 'Profile is not public');
      throw new ProfileAccessDeniedError('Profile is private');
    }

    // Check if profile is ready for public display
    if (!isProfilePublicReady(user.profile)) {
      logger.warn({ username }, 'Profile not ready for public display');
      throw new ProfileAccessDeniedError('Profile incomplete');
    }

    // Project safe fields only
    const publicProfile: PublicProfileDTO = {
      username: user.username,
      ...(user.profile.headline && { headline: user.profile.headline }),
      ...(user.profile.bio && { bio: user.profile.bio }),
      ...(user.profile.location && { location: user.profile.location }),
      ...(user.profile.yearsExperience !== null && { yearsExperience: user.profile.yearsExperience }),
      ...(user.profile.links && { links: user.profile.links as Array<{ label: string; url: string }> }),
      skills: user.profile.skills.map(skill => ({
        name: skill.name,
        level: skill.level,
        verified: skill.verified ?? false
      })),
      experiences: user.profile.experiences.map(exp => ({
        title: exp.title,
        company: exp.company,
        startDate: exp.startDate.toISOString(),
        ...(exp.endDate && { endDate: exp.endDate.toISOString() }),
        current: exp.current ?? false,
        ...(exp.summary && { summary: exp.summary })
      })),
      projects: user.profile.projects.map(project => ({
        name: project.name,
        ...(project.role && { role: project.role }),
        ...(project.description && { description: project.description }),
        ...(project.url && { url: project.url }),
        ...(project.startDate && { startDate: project.startDate.toISOString() }),
        ...(project.endDate && { endDate: project.endDate.toISOString() }),
        ...(project.highlights && { highlights: project.highlights })
      })),
      education: user.profile.education.map(edu => ({
        school: edu.school,
        ...(edu.degree && { degree: edu.degree }),
        ...(edu.field && { field: edu.field }),
        ...(edu.startYear !== null && { startYear: edu.startYear }),
        ...(edu.endYear !== null && { endYear: edu.endYear }),
        ...(edu.grade && { grade: edu.grade })
      }))
    };

    logger.info({ username, profileId: user.profile.id }, 'Public profile fetched');
    return publicProfile;
  } catch (error) {
    if (error instanceof ProfileNotFoundError || error instanceof ProfileAccessDeniedError) {
      throw error;
    }
    logger.error({ username, error }, 'Failed to fetch public profile');
    throw createProfileError(error, 'fetch public profile');
  }
}

/**
 * Search public profiles by criteria
 */
export async function searchPublicProfiles(params: {
  query?: string;
  skills?: string[];
  location?: string;
  yearsExperience?: { min?: number; max?: number };
  limit?: number;
  offset?: number;
}): Promise<{
  profiles: PublicProfileDTO[];
  total: number;
}> {
  try {
    const {
      query,
      skills,
      location,
      yearsExperience,
      limit = 20,
      offset = 0
    } = params;

    logger.debug({ params }, 'Searching public profiles');

    // Build where clause
    const where: any = {
      profile: {
        isPublic: true,
        completeness: { gte: 60 } // Only show reasonably complete profiles
      }
    };

    // Text search in username, headline, bio
    if (query) {
      where.OR = [
        { username: { contains: query, mode: 'insensitive' } },
        { profile: { headline: { contains: query, mode: 'insensitive' } } },
        { profile: { bio: { contains: query, mode: 'insensitive' } } }
      ];
    }

    // Location filter
    if (location) {
      where.profile.location = { contains: location, mode: 'insensitive' };
    }

    // Years experience filter
    if (yearsExperience) {
      if (yearsExperience.min !== undefined) {
        where.profile.yearsExperience = { gte: yearsExperience.min };
      }
      if (yearsExperience.max !== undefined) {
        where.profile.yearsExperience = {
          ...where.profile.yearsExperience,
          lte: yearsExperience.max
        };
      }
    }

    // Skills filter
    if (skills && skills.length > 0) {
      where.profile.skills = {
        some: {
          name: { in: skills, mode: 'insensitive' }
        }
      };
    }

    // Get total count
    const total = await prisma.user.count({ where });

    // Get profiles
    const users = await prisma.user.findMany({
      where,
      include: {
        profile: {
          include: {
            skills: { orderBy: { name: 'asc' } },
            experiences: { orderBy: { startDate: 'desc' } },
            projects: { orderBy: { createdAt: 'desc' } },
            education: { orderBy: { startYear: 'desc' } }
          }
        }
      },
      orderBy: [
        { profile: { completeness: 'desc' } },
        { profile: { updatedAt: 'desc' } }
      ],
      skip: offset,
      take: limit
    });

    // Transform to public DTOs
    const profiles: PublicProfileDTO[] = users
      .filter(user => user.profile && isProfilePublicReady(user.profile))
      .map(user => ({
        username: user.username,
        ...(user.profile!.headline && { headline: user.profile!.headline }),
        ...(user.profile!.bio && { bio: user.profile!.bio }),
        ...(user.profile!.location && { location: user.profile!.location }),
        ...(user.profile!.yearsExperience !== null && { yearsExperience: user.profile!.yearsExperience }),
        ...(user.profile!.links && { links: user.profile!.links as Array<{ label: string; url: string }> }),
        skills: user.profile!.skills.map(skill => ({
          name: skill.name,
          level: skill.level,
          verified: skill.verified ?? false
        })),
        experiences: user.profile!.experiences.map(exp => ({
          title: exp.title,
          company: exp.company,
          startDate: exp.startDate.toISOString(),
          ...(exp.endDate && { endDate: exp.endDate.toISOString() }),
          current: exp.current ?? false,
          ...(exp.summary && { summary: exp.summary })
        })),
        projects: user.profile!.projects.map(project => ({
          name: project.name,
          ...(project.role && { role: project.role }),
          ...(project.description && { description: project.description }),
          ...(project.url && { url: project.url }),
          ...(project.startDate && { startDate: project.startDate.toISOString() }),
          ...(project.endDate && { endDate: project.endDate.toISOString() }),
          ...(project.highlights && { highlights: project.highlights })
        })),
        education: user.profile!.education.map(edu => ({
          school: edu.school,
          ...(edu.degree && { degree: edu.degree }),
          ...(edu.field && { field: edu.field }),
          ...(edu.startYear !== null && { startYear: edu.startYear }),
          ...(edu.endYear !== null && { endYear: edu.endYear }),
          ...(edu.grade && { grade: edu.grade })
        }))
      }));

    logger.info({ 
      query, 
      skills, 
      location, 
      yearsExperience, 
      total, 
      returned: profiles.length 
    }, 'Public profiles search completed');

    return { profiles, total };
  } catch (error) {
    logger.error({ params, error }, 'Failed to search public profiles');
    throw createProfileError(error, 'search public profiles');
  }
}

/**
 * Get profile statistics for public display
 */
export async function getPublicStats(): Promise<{
  totalProfiles: number;
  publicProfiles: number;
  topSkills: Array<{ name: string; count: number }>;
  topLocations: Array<{ location: string; count: number }>;
}> {
  try {
    logger.debug('Fetching public profile statistics');

    // Get counts
    const [totalProfiles, publicProfiles] = await Promise.all([
      prisma.profile.count(),
      prisma.profile.count({ where: { isPublic: true, completeness: { gte: 60 } } })
    ]);

    // Get top skills from public profiles
    const skillStats = await prisma.skill.groupBy({
      by: ['name'],
      where: {
        profile: { isPublic: true, completeness: { gte: 60 } }
      },
      _count: { name: true },
      orderBy: { _count: { name: 'desc' } },
      take: 10
    });

    const topSkills = skillStats.map(stat => ({
      name: stat.name,
      count: stat._count.name
    }));

    // Get top locations from public profiles
    const locationStats = await prisma.profile.groupBy({
      by: ['location'],
      where: { 
        isPublic: true, 
        completeness: { gte: 60 },
        location: { not: null }
      },
      _count: { location: true },
      orderBy: { _count: { location: 'desc' } },
      take: 10
    });

    const topLocations = locationStats.map(stat => ({
      location: stat.location!,
      count: stat._count.location
    }));

    logger.info({ totalProfiles, publicProfiles }, 'Public stats fetched');

    return {
      totalProfiles,
      publicProfiles,
      topSkills,
      topLocations
    };
  } catch (error) {
    logger.error({ error }, 'Failed to fetch public stats');
    throw createProfileError(error, 'fetch public stats');
  }
}
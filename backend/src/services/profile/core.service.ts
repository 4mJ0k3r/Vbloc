import { Profile } from '@prisma/client';
import prisma from '../../db';
import { logger } from '../../utils/logger';
import { ProfileBasicsDTO } from '../../types/dtos/profile.dto';
import { ProfileWithRelations } from './types';
import { ProfileOperationError, createProfileError } from './errors';
import { calculateCompleteness } from './utils';

/**
 * Ensure profile exists for user, create if missing
 */
export async function ensureProfile(userId: string): Promise<Profile> {
  try {
    logger.debug({ userId }, 'Ensuring profile exists');

    // Try to find existing profile
    let profile = await prisma.profile.findUnique({
      where: { userId }
    });

    // Create if doesn't exist
    if (!profile) {
      profile = await prisma.profile.create({
        data: {
          userId,
          completeness: 0
        }
      });

      logger.info({ userId, profileId: profile.id }, 'Created new profile');
    }

    return profile;
  } catch (error) {
    logger.error({ userId, error }, 'Failed to ensure profile');
    throw createProfileError(error, 'ensure profile');
  }
}

/**
 * Get complete profile with all relations for authenticated user
 */
export async function getMe(userId: string): Promise<ProfileWithRelations | null> {
  try {
    logger.debug({ userId }, 'Fetching user profile');

    const profile = await prisma.profile.findUnique({
      where: { userId },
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
    });

    logger.debug({ userId, found: !!profile }, 'Profile fetch result');
    return profile;
  } catch (error) {
    logger.error({ userId, error }, 'Failed to fetch user profile');
    throw createProfileError(error, 'fetch profile');
  }
}

/**
 * Upsert profile basics
 */
export async function upsertMe(userId: string, data: ProfileBasicsDTO): Promise<Profile> {
  try {
    logger.debug({ userId, data }, 'Upserting profile basics');

    // Ensure profile exists first
    await ensureProfile(userId);

    // Update profile
    const profile = await prisma.profile.update({
      where: { userId },
      data: {
        ...(data.headline !== undefined && { headline: data.headline }),
        ...(data.bio !== undefined && { bio: data.bio }),
        ...(data.location !== undefined && { location: data.location }),
        ...(data.yearsExperience !== undefined && { yearsExperience: data.yearsExperience }),
        ...(data.links !== undefined && { links: data.links }),
        ...(data.jobPrefs !== undefined && { jobPrefs: data.jobPrefs as any }),
        ...(data.isPublic !== undefined && { isPublic: data.isPublic }),
        updatedAt: new Date()
      }
    });

    // Update completeness after profile update
    await updateCompleteness(profile.id);

    logger.info({ userId, profileId: profile.id }, 'Profile basics updated');
    return profile;
  } catch (error) {
    logger.error({ userId, error }, 'Failed to upsert profile basics');
    throw createProfileError(error, 'update profile');
  }
}

/**
 * Update profile completeness score
 */
/**
 * Compute profile completeness percentage without updating database
 */
export function computeCompleteness(profileWithRels: ProfileWithRelations): number {
  try {
    return calculateCompleteness(profileWithRels);
  } catch (error) {
    logger.error({ profileId: profileWithRels.id, error }, 'Failed to compute completeness');
    return 0;
  }
}

/**
 * Update profile completeness in database
 */
export async function updateCompleteness(profileId: string): Promise<number> {
  try {
    // Fetch profile with relations to calculate accurate completeness
    const profile = await prisma.profile.findUnique({
      where: { id: profileId },
      include: {
        skills: true,
        experiences: true,
        projects: true,
        education: true
      }
    });

    if (!profile) {
      throw new ProfileOperationError('update completeness', 'Profile not found');
    }

    // Calculate enhanced completeness including collections
    const completeness = calculateCompleteness(profile);

    // Update if changed
    if (completeness !== profile.completeness) {
      await prisma.profile.update({
        where: { id: profileId },
        data: { completeness }
      });

      logger.debug({ profileId, oldCompleteness: profile.completeness, newCompleteness: completeness }, 'Completeness updated');
    }

    return completeness;
  } catch (error) {
    logger.error({ profileId, error }, 'Failed to update completeness');
    throw createProfileError(error, 'update completeness');
  }
}

/**
 * Delete profile and all related data
 */
export async function deleteProfile(userId: string): Promise<void> {
  try {
    logger.debug({ userId }, 'Deleting profile');

    // Delete profile (cascades to related data due to schema constraints)
    await prisma.profile.delete({
      where: { userId }
    });

    logger.info({ userId }, 'Profile deleted');
  } catch (error) {
    logger.error({ userId, error }, 'Failed to delete profile');
    throw createProfileError(error, 'delete profile');
  }
}
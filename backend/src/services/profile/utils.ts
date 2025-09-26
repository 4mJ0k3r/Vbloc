import { Profile } from '@prisma/client';
import { CompletenessWeights, DEFAULT_COMPLETENESS_WEIGHTS, ProfileWithRelations } from './types';

/**
 * Calculate profile completeness score based on filled fields
 */
export function calculateCompleteness(
  profile: Profile,
  weights: CompletenessWeights = DEFAULT_COMPLETENESS_WEIGHTS
): number {
  let score = 0;

  // Basic profile fields
  if (profile.headline) score += weights.headline;
  if (profile.bio) score += weights.bio;
  if (profile.location) score += weights.location;
  
  // Links
  if (profile.links && Array.isArray(profile.links) && profile.links.length > 0) {
    score += weights.links;
  }

  return Math.min(score, 100);
}

/**
 * Calculate enhanced completeness with collection counts
 */
export function calculateEnhancedCompleteness(
  profile: ProfileWithRelations,
  weights: CompletenessWeights = DEFAULT_COMPLETENESS_WEIGHTS
): number {
  let score = calculateCompleteness(profile, weights);

  // Add points for collections
  if (profile.skills && profile.skills.length > 0) {
    score += weights.skills;
  }
  
  if (profile.experiences && profile.experiences.length > 0) {
    score += weights.experience;
  }
  
  if (profile.projects && profile.projects.length > 0) {
    score += weights.projects;
  }
  
  if (profile.education && profile.education.length > 0) {
    score += weights.education;
  }

  return Math.min(score, 100);
}

/**
 * Normalize skill name for comparison
 */
export function normalizeSkillName(name: string): string {
  return name.toLowerCase().trim();
}

/**
 * Create skill name map for efficient lookups
 */
export function createSkillNameMap<T extends { name: string }>(skills: T[]): Map<string, T> {
  return new Map(skills.map(skill => [normalizeSkillName(skill.name), skill]));
}

/**
 * Extract IDs from items that have them
 */
export function extractIds<T extends { id?: string | undefined }>(items: T[]): string[] {
  return items.filter(item => item.id).map(item => item.id!);
}

/**
 * Validate date range (start date should be before end date)
 */
export function validateDateRange(startDate: Date | string, endDate?: Date | string | null): boolean {
  if (!endDate) return true;
  
  const start = typeof startDate === 'string' ? new Date(startDate) : startDate;
  const end = typeof endDate === 'string' ? new Date(endDate) : endDate;
  
  return start <= end;
}

/**
 * Sanitize profile data for public view
 */
export function sanitizeForPublic<T extends Record<string, any>>(
  data: T,
  allowedFields: (keyof T)[]
): Partial<T> {
  const sanitized: Partial<T> = {};
  
  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      sanitized[field] = data[field];
    }
  }
  
  return sanitized;
}

/**
 * Convert dates to ISO strings for API responses
 */
export function serializeDates<T extends Record<string, any>>(obj: T): T {
  const serialized = { ...obj };
  
  for (const [key, value] of Object.entries(serialized)) {
    if (value instanceof Date) {
      (serialized as any)[key] = value.toISOString();
    } else if (value === null) {
      (serialized as any)[key] = undefined;
    }
  }
  
  return serialized;
}

/**
 * Check if profile is considered complete enough for public display
 */
export function isProfilePublicReady(profile: ProfileWithRelations): boolean {
  const completeness = calculateEnhancedCompleteness(profile);
  return completeness >= 60 && !!profile.headline && !!profile.bio;
}

/**
 * Generate profile summary for search/listing purposes
 */
export function generateProfileSummary(profile: ProfileWithRelations): string {
  const parts: string[] = [];
  
  if (profile.headline) parts.push(profile.headline);
  if (profile.location) parts.push(profile.location);
  if (profile.yearsExperience) parts.push(`${profile.yearsExperience} years experience`);
  
  const topSkills = profile.skills
    .slice(0, 3)
    .map(skill => skill.name)
    .join(', ');
  
  if (topSkills) parts.push(topSkills);
  
  return parts.join(' • ');
}
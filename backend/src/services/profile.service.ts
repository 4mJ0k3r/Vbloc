/**
 * Profile Service - Main entry point for profile operations
 * 
 * This service provides a unified interface for all profile-related operations
 * by re-exporting functions from specialized modules.
 */

// Re-export types and interfaces
export type { ProfileWithRelations, CompletenessWeights } from './profile/types';
export { DEFAULT_COMPLETENESS_WEIGHTS } from './profile/types';

// Re-export error classes
export {
  ProfileError,
  ProfileNotFoundError,
  ProfileAccessDeniedError,
  ProfileValidationError,
  ProfileOperationError,
  isProfileError,
  createProfileError
} from './profile/errors';

// Re-export utility functions
export {
  calculateCompleteness,
  calculateEnhancedCompleteness,
  normalizeSkillName,
  createSkillNameMap,
  extractIds,
  validateDateRange,
  sanitizeForPublic,
  serializeDates,
  isProfilePublicReady,
  generateProfileSummary
} from './profile/utils';

// Re-export core profile operations
export {
  ensureProfile,
  getMe,
  upsertMe,
  updateCompleteness,
  deleteProfile
} from './profile/core.service';

// Re-export collection operations
export {
  replaceSkills,
  replaceExperience,
  replaceProjects,
  replaceEducation,
  addSkill,
  removeSkill
} from './profile/collections.service';

// Re-export public profile operations
export {
  getPublicByUsername,
  searchPublicProfiles,
  getPublicStats
} from './profile/public.service';
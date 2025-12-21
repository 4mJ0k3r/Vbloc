import { Profile, Skill, Experience, Project, Education } from '@prisma/client';

/**
 * Profile with all relations type
 */
export interface ProfileWithRelations extends Profile {
  skills: Skill[];
  experiences: Experience[];
  projects: Project[];
  education: Education[];
}

/**
 * Sync strategy types for collections
 */
export type SyncStrategy = 'name-based' | 'id-based';

/**
 * Collection item with optional ID for sync operations
 */
export interface SyncableItem {
  id?: string;
  [key: string]: any;
}

/**
 * Completeness calculation weights
 */
export interface CompletenessWeights {
  headline: number;
  bio: number;
  location: number;
  links: number;
  skills: number;
  experience: number;
  projects: number;
  education: number;
}

/**
 * Default completeness weights
 */
export const DEFAULT_COMPLETENESS_WEIGHTS: CompletenessWeights = {
  headline: 20,
  bio: 20,
  location: 10,
  links: 10,
  skills: 15,
  experience: 15,
  projects: 5,
  education: 5
};
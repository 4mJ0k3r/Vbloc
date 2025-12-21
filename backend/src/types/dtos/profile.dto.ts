import { z } from 'zod';

/**
 * Profile Basics DTO schema for PUT /api/profiles/me
 */
export const ProfileBasicsDTOSchema = z.object({
  headline: z.string().max(120).optional(),
  bio: z.string().max(4000).optional(),
  location: z.string().max(120).optional(),
  yearsExperience: z.number().int().min(0).max(60).optional(),
  links: z.array(z.object({
    label: z.string().max(50),
    url: z.string().url()
  })).optional(),
  jobPrefs: z.object({
    remote: z.boolean().optional(),
    roles: z.array(z.string()).optional()
  }).passthrough().optional(),
  isPublic: z.boolean().optional()
});

/**
 * Skill DTO schema
 */
export const SkillDTOSchema = z.object({
  id: z.string().cuid().optional(),
  name: z.string().min(1).max(50),
  level: z.number().int().min(1).max(5),
  verified: z.boolean().optional()
});

/**
 * Experience DTO schema
 */
export const ExperienceDTOSchema = z.object({
  id: z.string().cuid().optional(),
  title: z.string().min(1),
  company: z.string().min(1),
  startDate: z.string().datetime(), // ISO date string
  endDate: z.string().datetime().optional(), // ISO date string
  current: z.boolean().optional(),
  summary: z.string().max(4000).optional()
});

/**
 * Project DTO schema
 */
export const ProjectDTOSchema = z.object({
  id: z.string().cuid().optional(),
  name: z.string().min(1),
  role: z.string().optional(),
  description: z.string().max(4000).optional(),
  url: z.string().url().optional(),
  startDate: z.string().datetime().optional(), // ISO date string
  endDate: z.string().datetime().optional(), // ISO date string
  highlights: z.any().optional() // JSON array of highlights
});

/**
 * Education DTO schema
 */
export const EducationDTOSchema = z.object({
  id: z.string().cuid().optional(),
  school: z.string().min(1),
  degree: z.string().optional(),
  field: z.string().optional(),
  startYear: z.number().int().min(1900).max(2100).optional(),
  endYear: z.number().int().min(1900).max(2100).optional(),
  grade: z.string().optional()
});

/**
 * Bulk operation DTOs
 */
export const SkillsUpsertDTOSchema = z.array(SkillDTOSchema).max(200);
export const ExperienceReplaceDTOSchema = z.array(ExperienceDTOSchema).max(100);
export const ProjectsReplaceDTOSchema = z.array(ProjectDTOSchema).max(100);
export const EducationReplaceDTOSchema = z.array(EducationDTOSchema).max(100);

/**
 * TypeScript types derived from schemas
 */
export type ProfileBasicsDTO = z.infer<typeof ProfileBasicsDTOSchema>;
export type SkillDTO = z.infer<typeof SkillDTOSchema>;
export type ExperienceDTO = z.infer<typeof ExperienceDTOSchema>;
export type ProjectDTO = z.infer<typeof ProjectDTOSchema>;
export type EducationDTO = z.infer<typeof EducationDTOSchema>;

export type SkillsUpsertDTO = z.infer<typeof SkillsUpsertDTOSchema>;
export type ExperienceReplaceDTO = z.infer<typeof ExperienceReplaceDTOSchema>;
export type ProjectsReplaceDTO = z.infer<typeof ProjectsReplaceDTOSchema>;
export type EducationReplaceDTO = z.infer<typeof EducationReplaceDTOSchema>;

/**
 * Public profile projection type (safe fields only)
 */
export interface PublicProfileDTO {
  username: string;
  headline?: string;
  bio?: string;
  location?: string;
  yearsExperience?: number;
  links?: Array<{ label: string; url: string }>;
  skills: Array<{
    name: string;
    level: number;
    verified: boolean;
  }>;
  experiences: Array<{
    title: string;
    company: string;
    startDate: string;
    endDate?: string;
    current: boolean;
    summary?: string;
  }>;
  projects: Array<{
    name: string;
    role?: string;
    description?: string;
    url?: string;
    startDate?: string;
    endDate?: string;
    highlights?: any;
  }>;
  education: Array<{
    school: string;
    degree?: string;
    field?: string;
    startYear?: number;
    endYear?: number;
    grade?: string;
  }>;
}
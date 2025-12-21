import { Skill, Experience, Project, Education } from '@prisma/client';
import prisma from '../../db';
import { logger } from '../../utils/logger';
import {
  SkillDTO,
  ExperienceDTO,
  ProjectDTO,
  EducationDTO
} from '../../types/dtos/profile.dto';
import { createProfileError } from './errors';
import { ensureProfile } from './core.service';
import { 
  normalizeSkillName, 
  createSkillNameMap, 
  extractIds,
  validateDateRange 
} from './utils';

/**
 * Replace skills using name-based sync strategy
 */
export async function replaceSkills(userId: string, items: SkillDTO[]): Promise<Skill[]> {
  try {
    logger.debug({ userId, itemCount: items.length }, 'Replacing skills');

    // Ensure profile exists
    const profile = await ensureProfile(userId);

    // Normalize incoming skill names
    const incomingNames = items.map(item => normalizeSkillName(item.name));
    const nameMap = createSkillNameMap(items);

    // Delete skills not present in incoming list
    await prisma.skill.deleteMany({
      where: {
        profileId: profile.id,
        name: {
          notIn: Array.from(nameMap.keys())
        }
      }
    });

    // Upsert skills
    const upsertPromises = Array.from(nameMap.entries()).map(async ([normalizedName, skillData]) => {
      const existingSkill = await prisma.skill.findFirst({
        where: {
          profileId: profile.id,
          name: skillData.name
        }
      });

      if (existingSkill) {
        return prisma.skill.update({
          where: { id: existingSkill.id },
          data: {
            level: skillData.level,
            verified: skillData.verified ?? false,
            updatedAt: new Date()
          }
        });
      } else {
        return prisma.skill.create({
          data: {
            profileId: profile.id,
            name: skillData.name,
            level: skillData.level,
            verified: skillData.verified ?? false
          }
        });
      }
    });

    const skills = await Promise.all(upsertPromises);

    logger.info({ userId, profileId: profile.id, skillCount: skills.length }, 'Skills replaced');
    return skills;
  } catch (error) {
    logger.error({ userId, error }, 'Failed to replace skills');
    throw createProfileError(error, 'replace skills');
  }
}

/**
 * Replace experiences using id-based sync strategy
 */
export async function replaceExperience(userId: string, items: ExperienceDTO[]): Promise<Experience[]> {
  try {
    logger.debug({ userId, itemCount: items.length }, 'Replacing experiences');

    const profile = await ensureProfile(userId);

    // Validate date ranges
    for (const item of items) {
      if (item.endDate && !validateDateRange(item.startDate, item.endDate)) {
        throw new Error(`Invalid date range for experience: ${item.title}`);
      }
    }

    // Collect incoming IDs
    const incomingIds = extractIds(items);

    // Delete existing experiences not in incoming list
    if (incomingIds.length > 0) {
      await prisma.experience.deleteMany({
        where: {
          profileId: profile.id,
          id: { notIn: incomingIds }
        }
      });
    } else {
      // If no IDs provided, delete all existing
      await prisma.experience.deleteMany({
        where: { profileId: profile.id }
      });
    }

    // Process each item
    const upsertPromises = items.map(item => {
      if (item.id) {
        // Update existing
        return prisma.experience.update({
          where: { id: item.id },
          data: {
            title: item.title,
            company: item.company,
            startDate: new Date(item.startDate),
            endDate: item.endDate ? new Date(item.endDate) : null,
            current: item.current ?? false,
            ...(item.summary !== undefined && { summary: item.summary }),
            updatedAt: new Date()
          }
        });
      } else {
        // Create new
        return prisma.experience.create({
          data: {
            profileId: profile.id,
            title: item.title,
            company: item.company,
            startDate: new Date(item.startDate),
            endDate: item.endDate ? new Date(item.endDate) : null,
            current: item.current ?? false,
            ...(item.summary !== undefined && { summary: item.summary })
          }
        });
      }
    });

    const experiences = await Promise.all(upsertPromises);

    logger.info({ userId, profileId: profile.id, experienceCount: experiences.length }, 'Experiences replaced');
    return experiences;
  } catch (error) {
    logger.error({ userId, error }, 'Failed to replace experiences');
    throw createProfileError(error, 'replace experiences');
  }
}

/**
 * Replace projects using id-based sync strategy
 */
export async function replaceProjects(userId: string, items: ProjectDTO[]): Promise<Project[]> {
  try {
    logger.debug({ userId, itemCount: items.length }, 'Replacing projects');

    const profile = await ensureProfile(userId);

    // Validate date ranges
    for (const item of items) {
      if (item.startDate && item.endDate && !validateDateRange(item.startDate, item.endDate)) {
        throw new Error(`Invalid date range for project: ${item.name}`);
      }
    }

    // Collect incoming IDs
    const incomingIds = extractIds(items);

    // Delete existing projects not in incoming list
    if (incomingIds.length > 0) {
      await prisma.project.deleteMany({
        where: {
          profileId: profile.id,
          id: { notIn: incomingIds }
        }
      });
    } else {
      // If no IDs provided, delete all existing
      await prisma.project.deleteMany({
        where: { profileId: profile.id }
      });
    }

    // Process each item
    const upsertPromises = items.map(item => {
      if (item.id) {
        // Update existing
        return prisma.project.update({
          where: { id: item.id },
          data: {
            name: item.name,
            ...(item.role !== undefined && { role: item.role }),
            ...(item.description !== undefined && { description: item.description }),
            ...(item.url !== undefined && { url: item.url }),
            startDate: item.startDate ? new Date(item.startDate) : null,
            endDate: item.endDate ? new Date(item.endDate) : null,
            ...(item.highlights !== undefined && { highlights: item.highlights }),
            updatedAt: new Date()
          }
        });
      } else {
        // Create new
        return prisma.project.create({
          data: {
            profileId: profile.id,
            name: item.name,
            ...(item.role !== undefined && { role: item.role }),
            ...(item.description !== undefined && { description: item.description }),
            ...(item.url !== undefined && { url: item.url }),
            startDate: item.startDate ? new Date(item.startDate) : null,
            endDate: item.endDate ? new Date(item.endDate) : null,
            ...(item.highlights !== undefined && { highlights: item.highlights })
          }
        });
      }
    });

    const projects = await Promise.all(upsertPromises);

    logger.info({ userId, profileId: profile.id, projectCount: projects.length }, 'Projects replaced');
    return projects;
  } catch (error) {
    logger.error({ userId, error }, 'Failed to replace projects');
    throw createProfileError(error, 'replace projects');
  }
}

/**
 * Replace education using id-based sync strategy
 */
export async function replaceEducation(userId: string, items: EducationDTO[]): Promise<Education[]> {
  try {
    logger.debug({ userId, itemCount: items.length }, 'Replacing education');

    const profile = await ensureProfile(userId);

    // Validate year ranges
    for (const item of items) {
      if (item.endYear && item.startYear && item.startYear > item.endYear) {
        throw new Error(`Invalid year range for education: ${item.school}`);
      }
    }

    // Collect incoming IDs
    const incomingIds = extractIds(items);

    // Delete existing education not in incoming list
    if (incomingIds.length > 0) {
      await prisma.education.deleteMany({
        where: {
          profileId: profile.id,
          id: { notIn: incomingIds }
        }
      });
    } else {
      // If no IDs provided, delete all existing
      await prisma.education.deleteMany({
        where: { profileId: profile.id }
      });
    }

    // Process each item
    const upsertPromises = items.map(item => {
      if (item.id) {
        // Update existing
        return prisma.education.update({
          where: { id: item.id },
          data: {
            school: item.school,
            ...(item.degree !== undefined && { degree: item.degree }),
            ...(item.field !== undefined && { field: item.field }),
            ...(item.startYear !== undefined && { startYear: item.startYear }),
            ...(item.endYear !== undefined && { endYear: item.endYear }),
            ...(item.grade !== undefined && { grade: item.grade }),
            updatedAt: new Date()
          }
        });
      } else {
        // Create new
        return prisma.education.create({
          data: {
            profileId: profile.id,
            school: item.school,
            ...(item.degree !== undefined && { degree: item.degree }),
            ...(item.field !== undefined && { field: item.field }),
            ...(item.startYear !== undefined && { startYear: item.startYear }),
            ...(item.endYear !== undefined && { endYear: item.endYear }),
            ...(item.grade !== undefined && { grade: item.grade })
          }
        });
      }
    });

    const education = await Promise.all(upsertPromises);

    logger.info({ userId, profileId: profile.id, educationCount: education.length }, 'Education replaced');
    return education;
  } catch (error) {
    logger.error({ userId, error }, 'Failed to replace education');
    throw createProfileError(error, 'replace education');
  }
}

/**
 * Add a single skill
 */
export async function addSkill(userId: string, skillData: SkillDTO): Promise<Skill> {
  try {
    const profile = await ensureProfile(userId);

    const existingSkill = await prisma.skill.findFirst({
      where: {
        profileId: profile.id,
        name: skillData.name
      }
    });

    let skill: Skill;
    if (existingSkill) {
      skill = await prisma.skill.update({
        where: { id: existingSkill.id },
        data: {
          level: skillData.level,
          verified: skillData.verified ?? false,
          updatedAt: new Date()
        }
      });
    } else {
      skill = await prisma.skill.create({
        data: {
          profileId: profile.id,
          name: skillData.name,
          level: skillData.level,
          verified: skillData.verified ?? false
        }
      });
    }

    logger.info({ userId, skillId: skill.id, skillName: skill.name }, 'Skill added/updated');
    return skill;
  } catch (error) {
    logger.error({ userId, error }, 'Failed to add skill');
    throw createProfileError(error, 'add skill');
  }
}

/**
 * Remove a skill by name
 */
export async function removeSkill(userId: string, skillName: string): Promise<void> {
  try {
    const profile = await ensureProfile(userId);

    const skill = await prisma.skill.findFirst({
      where: {
        profileId: profile.id,
        name: skillName
      }
    });

    if (skill) {
      await prisma.skill.delete({
        where: { id: skill.id }
      });
    }

    logger.info({ userId, skillName }, 'Skill removed');
  } catch (error) {
    logger.error({ userId, skillName, error }, 'Failed to remove skill');
    throw createProfileError(error, 'remove skill');
  }
}
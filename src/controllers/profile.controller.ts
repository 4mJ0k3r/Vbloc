import { Request, Response, NextFunction } from 'express';
import { 
  ProfileBasicsDTOSchema,
  SkillsUpsertDTOSchema,
  ExperienceReplaceDTOSchema,
  ProjectsReplaceDTOSchema,
  EducationReplaceDTOSchema
} from '../types/dtos/profile.dto';
import * as profileService from '../services/profile/core.service';
import * as collectionsService from '../services/profile/collections.service';
import * as publicService from '../services/profile/public.service';
import { logger } from '../utils/logger';

/**
 * GET /api/profiles/me
 * Get current user's profile
 */
export const getMyProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    logger.info({ userId }, 'Getting user profile');

    const profile = await profileService.getMe(userId);

    res.json({ data: profile });
  } catch (error) {
    logger.error({
      error: error instanceof Error ? error.message : 'Unknown error',
      userId: req.user?.id
    }, 'Failed to get user profile');
    
    next(error);
  }
};

/**
 * PUT /api/profiles/me
 * Update current user's profile basics
 */
export const putMyProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Validate request body with ProfileBasicsDTO
    const validationResult = ProfileBasicsDTOSchema.safeParse(req.body);
    
    if (!validationResult.success) {
      logger.warn({
        errors: validationResult.error.issues,
        body: req.body,
        userId
      }, 'Profile update validation failed');
      
      res.status(400).json({
        error: 'Validation failed',
        message: 'Invalid profile data',
        details: validationResult.error.issues
      });
      return;
    }

    logger.info({ userId }, 'Updating user profile');

    const updatedProfile = await profileService.upsertMe(userId, validationResult.data);

    res.json({ data: updatedProfile });
  } catch (error) {
    logger.error({
      error: error instanceof Error ? error.message : 'Unknown error',
      userId: req.user?.id
    }, 'Failed to update user profile');
    
    next(error);
  }
};

/**
 * PUT /api/profiles/me/skills
 * Replace current user's skills
 */
export const putMySkills = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Validate request body with SkillsUpsertDTO
    const validationResult = SkillsUpsertDTOSchema.safeParse(req.body);
    
    if (!validationResult.success) {
      logger.warn({
        errors: validationResult.error.issues,
        body: req.body,
        userId
      }, 'Skills update validation failed');
      
      res.status(400).json({
        error: 'Validation failed',
        message: 'Invalid skills data',
        details: validationResult.error.issues
      });
      return;
    }

    logger.info({ userId, skillsCount: validationResult.data.length }, 'Replacing user skills');

    const updatedSkills = await collectionsService.replaceSkills(userId, validationResult.data);

    res.json({ data: updatedSkills });
  } catch (error) {
    logger.error({
      error: error instanceof Error ? error.message : 'Unknown error',
      userId: req.user?.id
    }, 'Failed to update user skills');
    
    next(error);
  }
};

/**
 * PUT /api/profiles/me/experience
 * Replace current user's experience
 */
export const putMyExperience = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Validate request body with ExperienceReplaceDTO
    const validationResult = ExperienceReplaceDTOSchema.safeParse(req.body);
    
    if (!validationResult.success) {
      logger.warn({
        errors: validationResult.error.issues,
        body: req.body,
        userId
      }, 'Experience update validation failed');
      
      res.status(400).json({
        error: 'Validation failed',
        message: 'Invalid experience data',
        details: validationResult.error.issues
      });
      return;
    }

    logger.info({ userId, experienceCount: validationResult.data.length }, 'Replacing user experience');

    const updatedExperience = await collectionsService.replaceExperience(userId, validationResult.data);

    res.json({ data: updatedExperience });
  } catch (error) {
    logger.error({
      error: error instanceof Error ? error.message : 'Unknown error',
      userId: req.user?.id
    }, 'Failed to update user experience');
    
    next(error);
  }
};

/**
 * PUT /api/profiles/me/projects
 * Replace current user's projects
 */
export const putMyProjects = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Validate request body with ProjectsReplaceDTO
    const validationResult = ProjectsReplaceDTOSchema.safeParse(req.body);
    
    if (!validationResult.success) {
      logger.warn({
        errors: validationResult.error.issues,
        body: req.body,
        userId
      }, 'Projects update validation failed');
      
      res.status(400).json({
        error: 'Validation failed',
        message: 'Invalid projects data',
        details: validationResult.error.issues
      });
      return;
    }

    logger.info({ userId, projectsCount: validationResult.data.length }, 'Replacing user projects');

    const updatedProjects = await collectionsService.replaceProjects(userId, validationResult.data);

    res.json({ data: updatedProjects });
  } catch (error) {
    logger.error({
      error: error instanceof Error ? error.message : 'Unknown error',
      userId: req.user?.id
    }, 'Failed to update user projects');
    
    next(error);
  }
};

/**
 * PUT /api/profiles/me/education
 * Replace current user's education
 */
export const putMyEducation = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Validate request body with EducationReplaceDTO
    const validationResult = EducationReplaceDTOSchema.safeParse(req.body);
    
    if (!validationResult.success) {
      logger.warn({
        errors: validationResult.error.issues,
        body: req.body,
        userId
      }, 'Education update validation failed');
      
      res.status(400).json({
        error: 'Validation failed',
        message: 'Invalid education data',
        details: validationResult.error.issues
      });
      return;
    }

    logger.info({ userId, educationCount: validationResult.data.length }, 'Replacing user education');

    const updatedEducation = await collectionsService.replaceEducation(userId, validationResult.data);

    res.json({ data: updatedEducation });
  } catch (error) {
    logger.error({
      error: error instanceof Error ? error.message : 'Unknown error',
      userId: req.user?.id
    }, 'Failed to update user education');
    
    next(error);
  }
};

/**
 * GET /api/profiles/:username
 * Get public profile by username
 */
export const getPublicProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { username } = req.params;
    
    if (!username) {
      res.status(400).json({ error: 'Username parameter is required' });
      return;
    }

    logger.info({ username }, 'Getting public profile');

    const publicProfile = await publicService.getPublicByUsername(username);

    if (!publicProfile) {
      res.status(404).json({ error: 'Profile not found or not public' });
      return;
    }

    res.json({ data: publicProfile });
  } catch (error) {
    logger.error({
      error: error instanceof Error ? error.message : 'Unknown error',
      username: req.params.username
    }, 'Failed to get public profile');
    
    next(error);
  }
};
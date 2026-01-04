/**
 * Profile Scorer Service
 * 
 * Computes skill axis scores based on profile data and platform stats.
 * Uses AI when available, falls back to algorithmic scoring.
 */

import prisma from '../db';
import { logger } from '../utils/logger';        
import { isAIEnabled } from './config';

export interface AxisDefinition {
  key: string;
  label: string;
  weight: number;
  description: string;
}

export interface ScoringResult {
  axisKey: string;
  axisLabel: string;
  score: number;          // 0-100
  confidence: number;     // 0-1
  reasoning: string;
}

export interface ProfileData {
  headline?: string | null;
  bio?: string | null;
  yearsExperience?: number | null;
  skills: Array<{ name: string; level: number }>;
  experiences: Array<{ title: string; company: string; summary?: string | null }>;
  projects: Array<{ name: string; description?: string | null }>;
}

export interface PlatformData {
  github?: {
    stars: number;
    repos: number;
    languages: Record<string, number>;
  };
  leetcode?: {
    solved: number;
    easy: number;
    medium: number;
    hard: number;
  };
  codeforces?: {
    rating: number | null;
  };
}

/**
 * Score a skill based on name matching and level
 */
function scoreSkillMatch(skillName: string, keywords: string[], level: number): number {
  const normalizedSkill = skillName.toLowerCase();
  for (const keyword of keywords) {
    if (normalizedSkill.includes(keyword.toLowerCase())) {
      return Math.min(100, level * 20); // level 1-5 -> 20-100
    }
  }
  return 0;
}

/**
 * Compute scores using algorithmic approach (fallback when no AI)
 */
export function computeAlgorithmicScores(
  axes: AxisDefinition[],
  profile: ProfileData,
  platform: PlatformData
): ScoringResult[] {
  const results: ScoringResult[] = [];

  for (const axis of axes) {
    let score = 0;
    let confidence = 0.5;
    let reasoning = '';

    switch (axis.key) {
      // Frontend-related axes
      case 'html_css':
      case 'ui_ux':
        score = computeFrontendScore(profile, platform, ['html', 'css', 'sass', 'tailwind', 'bootstrap']);
        reasoning = 'Based on frontend skills and project experience';
        break;

      case 'javascript':
        score = computeLanguageScore(profile, platform, ['javascript', 'typescript', 'js', 'ts', 'node']);
        reasoning = 'Based on JavaScript/TypeScript skills and GitHub data';
        break;

      case 'frameworks':
      case 'frontend':
        score = computeFrontendScore(profile, platform, ['react', 'vue', 'angular', 'svelte', 'next']);
        reasoning = 'Based on framework experience in skills and projects';
        break;

      // Backend-related axes
      case 'api_design':
      case 'backend':
        score = computeBackendScore(profile, platform, ['api', 'rest', 'graphql', 'express', 'fastify']);
        reasoning = 'Based on backend skills and API experience';
        break;

      case 'databases':
        score = computeSkillScore(profile, ['postgresql', 'mysql', 'mongodb', 'redis', 'sql', 'database', 'prisma']);
        reasoning = 'Based on database technologies in skills';
        break;

      case 'server_languages':
        score = computeLanguageScore(profile, platform, ['python', 'go', 'java', 'rust', 'c#', 'php', 'ruby']);
        reasoning = 'Based on server-side language proficiency';
        break;

      // System & Architecture
      case 'system_design':
        score = computeSystemDesignScore(profile, platform);
        reasoning = 'Based on experience level, project complexity, and GitHub activity';
        break;

      // DevOps
      case 'devops':
      case 'ci_cd':
        score = computeSkillScore(profile, ['docker', 'kubernetes', 'aws', 'gcp', 'azure', 'ci/cd', 'jenkins', 'github actions']);
        reasoning = 'Based on DevOps-related skills';
        break;

      case 'containers':
        score = computeSkillScore(profile, ['docker', 'kubernetes', 'k8s', 'container']);
        reasoning = 'Based on containerization skills';
        break;

      case 'cloud':
        score = computeSkillScore(profile, ['aws', 'gcp', 'azure', 'cloud', 'lambda', 'ec2', 's3']);
        reasoning = 'Based on cloud platform experience';
        break;

      // Problem Solving & Testing
      case 'problem_solving':
        score = computeProblemSolvingScore(profile, platform);
        reasoning = 'Based on LeetCode stats and coding challenge experience';
        confidence = platform.leetcode ? 0.8 : 0.4;
        break;

      case 'testing':
        score = computeSkillScore(profile, ['jest', 'mocha', 'pytest', 'testing', 'tdd', 'cypress', 'selenium']);
        reasoning = 'Based on testing frameworks in skills';
        break;

      case 'performance':
        score = computeSkillScore(profile, ['performance', 'optimization', 'caching', 'lighthouse']);
        reasoning = 'Based on performance-related skills and experience';
        break;

      case 'security':
        score = computeSkillScore(profile, ['security', 'auth', 'oauth', 'encryption', 'owasp']);
        reasoning = 'Based on security-related skills';
        break;

      // Data & ML
      case 'sql':
        score = computeSkillScore(profile, ['sql', 'postgresql', 'mysql', 'oracle']);
        reasoning = 'Based on SQL database skills';
        break;

      case 'etl':
      case 'data_processing':
        score = computeSkillScore(profile, ['etl', 'airflow', 'spark', 'data pipeline', 'kafka']);
        reasoning = 'Based on data processing skills';
        break;

      case 'python':
        score = computeLanguageScore(profile, platform, ['python', 'py']);
        reasoning = 'Based on Python proficiency';
        break;

      case 'ml_algorithms':
      case 'frameworks': // ML frameworks
        score = computeSkillScore(profile, ['tensorflow', 'pytorch', 'keras', 'scikit', 'machine learning', 'ml', 'deep learning']);
        reasoning = 'Based on ML framework experience';
        break;

      default:
        // Generic skill matching
        score = computeSkillScore(profile, [axis.key.replace('_', ' ')]);
        reasoning = `Based on "${axis.label}" related skills`;
        break;
    }

    results.push({
      axisKey: axis.key,
      axisLabel: axis.label,
      score: Math.min(100, Math.max(0, Math.round(score))),
      confidence,
      reasoning,
    });
  }

  return results;
}

/**
 * Compute score based on skill matching
 */
function computeSkillScore(profile: ProfileData, keywords: string[]): number {
  let maxScore = 0;
  
  for (const skill of profile.skills) {
    const skillScore = scoreSkillMatch(skill.name, keywords, skill.level);
    maxScore = Math.max(maxScore, skillScore);
  }

  // Boost if mentioned in bio/headline
  if (profile.bio || profile.headline) {
    const text = `${profile.bio || ''} ${profile.headline || ''}`.toLowerCase();
    for (const keyword of keywords) {
      if (text.includes(keyword.toLowerCase())) {
        maxScore = Math.min(100, maxScore + 10);
        break;
      }
    }
  }

  return maxScore;
}

/**
 * Compute frontend-specific score
 */
function computeFrontendScore(profile: ProfileData, platform: PlatformData, keywords: string[]): number {
  let score = computeSkillScore(profile, keywords);

  // Boost from GitHub languages
  if (platform.github?.languages) {
    const frontendLangs = ['JavaScript', 'TypeScript', 'HTML', 'CSS', 'Vue', 'Svelte'];
    for (const lang of frontendLangs) {
      if (platform.github.languages[lang]) {
        score = Math.min(100, score + platform.github.languages[lang] * 0.2);
      }
    }
  }

  return score;
}

/**
 * Compute backend-specific score
 */
function computeBackendScore(profile: ProfileData, platform: PlatformData, keywords: string[]): number {
  let score = computeSkillScore(profile, keywords);

  // Boost from experience
  if (profile.yearsExperience) {
    score = Math.min(100, score + profile.yearsExperience * 3);
  }

  // Boost from GitHub activity
  if (platform.github?.repos) {
    score = Math.min(100, score + Math.min(20, platform.github.repos));
  }

  return score;
}

/**
 * Compute language-specific score
 */
function computeLanguageScore(profile: ProfileData, platform: PlatformData, keywords: string[]): number {
  let score = computeSkillScore(profile, keywords);

  // Boost from GitHub languages
  if (platform.github?.languages) {
    for (const keyword of keywords) {
      const langKey = Object.keys(platform.github.languages).find(
        l => l.toLowerCase().includes(keyword.toLowerCase())
      );
      if (langKey && platform.github.languages[langKey]) {
        score = Math.min(100, score + platform.github.languages[langKey] * 0.3);
      }
    }
  }

  return score;
}

/**
 * Compute system design score
 */
function computeSystemDesignScore(profile: ProfileData, platform: PlatformData): number {
  let score = 20; // Base score

  // Years of experience is a strong indicator
  if (profile.yearsExperience) {
    score += Math.min(40, profile.yearsExperience * 8);
  }

  // GitHub stars indicate project quality
  if (platform.github?.stars) {
    score += Math.min(20, platform.github.stars);
  }

  // Number of projects
  score += Math.min(20, profile.projects.length * 5);

  return Math.min(100, score);
}

/**
 * Compute problem-solving score
 */
function computeProblemSolvingScore(profile: ProfileData, platform: PlatformData): number {
  let score = 30; // Base score

  // LeetCode is the main signal
  if (platform.leetcode) {
    // Total solved contributes up to 30 points
    score += Math.min(30, platform.leetcode.solved * 0.1);
    
    // Hard problems are worth more
    score += Math.min(20, platform.leetcode.hard * 2);
    
    // Medium problems
    score += Math.min(10, platform.leetcode.medium * 0.5);
  }

  // Codeforces rating
  if (platform.codeforces?.rating) {
    // Rating 1200+ is competent, 1600+ is strong, 2000+ is expert
    if (platform.codeforces.rating >= 2000) score = Math.max(score, 90);
    else if (platform.codeforces.rating >= 1600) score = Math.max(score, 75);
    else if (platform.codeforces.rating >= 1200) score = Math.max(score, 60);
  }

  return Math.min(100, score);
}

/**
 * Compute overall hireable score from axis scores
 */
export function computeHireableScore(axisScores: ScoringResult[]): number {
  if (axisScores.length === 0) return 0;

  const total = axisScores.reduce((sum, s) => sum + s.score, 0);
  return Math.round(total / axisScores.length);
}

/**
 * Score a profile and save results to database
 */
export async function scoreProfile(profileId: string, roleTemplateId?: string): Promise<{
  axisScores: ScoringResult[];
  hireableScore: number;
}> {
  logger.info({ profileId, roleTemplateId }, 'Scoring profile');

  // Get profile with all relations
  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    include: {
      skills: true,
      experiences: true,
      projects: true,
      platformStats: true,
    },
  });

  if (!profile) {
    throw new Error('Profile not found');
  }

  // Get role template axes
  let axes: AxisDefinition[] = [];
  
  if (roleTemplateId) {
    const template = await prisma.roleTemplate.findUnique({
      where: { id: roleTemplateId },
    });
    if (template) {
      axes = template.axes as unknown as AxisDefinition[];
    }
  }

  // Default axes if no template
  if (axes.length === 0) {
    axes = [
      { key: 'problem_solving', label: 'Problem Solving', weight: 20, description: '' },
      { key: 'system_design', label: 'System Design', weight: 15, description: '' },
      { key: 'backend', label: 'Backend', weight: 20, description: '' },
      { key: 'frontend', label: 'Frontend', weight: 15, description: '' },
      { key: 'databases', label: 'Databases', weight: 15, description: '' },
      { key: 'devops', label: 'DevOps', weight: 15, description: '' },
    ];
  }

  // Prepare profile data
  const profileData: ProfileData = {
    headline: profile.headline,
    bio: profile.bio,
    yearsExperience: profile.yearsExperience,
    skills: profile.skills.map(s => ({ name: s.name, level: s.level })),
    experiences: profile.experiences.map(e => ({
      title: e.title,
      company: e.company,
      summary: e.summary,
    })),
    projects: profile.projects.map(p => ({
      name: p.name,
      description: p.description,
    })),
  };

  // Prepare platform data
  const platformData: PlatformData = {};
  
  if (profile.platformStats?.githubConnected) {
    platformData.github = {
      stars: profile.platformStats.githubStars,
      repos: profile.platformStats.githubRepos,
      languages: (profile.platformStats.githubLanguages as Record<string, number>) || {},
    };
  }

  if (profile.platformStats?.leetcodeConnected) {
    platformData.leetcode = {
      solved: profile.platformStats.leetcodeSolved,
      easy: profile.platformStats.leetcodeEasy,
      medium: profile.platformStats.leetcodeMedium,
      hard: profile.platformStats.leetcodeHard,
    };
  }

  if (profile.platformStats?.codeforcesConnected) {
    platformData.codeforces = {
      rating: profile.platformStats.codeforcesRating,
    };
  }

  // Compute scores (using AI if available, else algorithmic)
  let axisScores: ScoringResult[];
  
  if (isAIEnabled()) {
    // TODO: Implement AI-based scoring with LangChain
    // For now, fall back to algorithmic
    logger.info({ profileId }, 'AI enabled but using algorithmic scoring for prototype');
    axisScores = computeAlgorithmicScores(axes, profileData, platformData);
  } else {
    axisScores = computeAlgorithmicScores(axes, profileData, platformData);
  }

  // Compute hireable score
  const hireableScore = computeHireableScore(axisScores);

  // Save scores to database
  for (const score of axisScores) {
    await prisma.axisScore.upsert({
      where: {
        profileId_axisKey: {
          profileId,
          axisKey: score.axisKey,
        },
      },
      update: {
        axisLabel: score.axisLabel,
        score: score.score,
        confidence: score.confidence,
        reasoning: score.reasoning,
        computedAt: new Date(),
      },
      create: {
        profileId,
        axisKey: score.axisKey,
        axisLabel: score.axisLabel,
        score: score.score,
        confidence: score.confidence,
        reasoning: score.reasoning,
      },
    });
  }

  // Update profile with hireable score
  await prisma.profile.update({
    where: { id: profileId },
    data: {
      hireableScore,
      targetRoleId: roleTemplateId ?? null,
      lastScoredAt: new Date(),
    },
  });

  logger.info({ profileId, hireableScore, axisCount: axisScores.length }, 'Profile scored successfully');

  return {
    axisScores,
    hireableScore,
  };
}

/**
 * Get axis scores for a profile
 */
export async function getAxisScores(profileId: string): Promise<ScoringResult[]> {
  const scores = await prisma.axisScore.findMany({
    where: { profileId },
    orderBy: { score: 'desc' },
  });

  return scores.map(s => ({
    axisKey: s.axisKey,
    axisLabel: s.axisLabel,
    score: s.score,
    confidence: s.confidence,
    reasoning: s.reasoning || '',
  }));
}

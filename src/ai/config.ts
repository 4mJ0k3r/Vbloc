// AI Engine Configuration
import { logger } from '../utils/logger';

export interface AIConfig {
  openaiApiKey: string | null;
  model: string;
  isEnabled: boolean;
}

/**
 * Get AI configuration from environment
 */
export function getAIConfig(): AIConfig {
  const apiKey = process.env.OPENAI_API_KEY || null;
  const model = process.env.OPENAI_MODEL || 'gpt-4-turbo-preview';
  const isEnabled = !!apiKey;

  if (!isEnabled) {
    logger.warn('OpenAI API key not configured. AI scoring will use fallback algorithm.');
  }

  return {
    openaiApiKey: apiKey,
    model,
    isEnabled,
  };
}

/**
 * Check if AI features are available
 */
export function isAIEnabled(): boolean {
  return !!process.env.OPENAI_API_KEY;
}

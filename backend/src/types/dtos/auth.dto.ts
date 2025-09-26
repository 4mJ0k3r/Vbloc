import { z } from 'zod';

/**
 * Registration DTO schema
 */
export const RegisterDTOSchema = z.object({
  email: z.string().email('Invalid email format'),
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(32, 'Username must be at most 32 characters')
    .toLowerCase()
    .regex(/^[a-z0-9-_]+$/, 'Username can only contain lowercase letters, numbers, hyphens, and underscores'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters'),
});

/**
 * Login DTO schema
 */
export const LoginDTOSchema = z.object({
  emailOrUsername: z
    .string()
    .min(3, 'Email or username must be at least 3 characters')
    .max(128, 'Email or username must be at most 128 characters'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters'),
});

/**
 * User safe DTO schema for responses (no sensitive data)
 */
export const UserSafeDTOSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  username: z.string(),
  role: z.enum(['DEVELOPER', 'RECRUITER']),
  createdAt: z.date().optional(),
});

// Export TypeScript types
export type RegisterDTO = z.infer<typeof RegisterDTOSchema>;
export type LoginDTO = z.infer<typeof LoginDTOSchema>;
export type UserSafeDTO = z.infer<typeof UserSafeDTOSchema>;
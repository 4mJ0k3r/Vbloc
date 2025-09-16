import { User as PrismaUser, Role } from '@prisma/client';

// Re-export Prisma types
export { Role } from '@prisma/client';

// User types
export type User = PrismaUser;

export type CreateUserInput = {
  email: string;
  username: string;
  passwordHash: string;
  role: Role;
};

export type UpdateUserInput = Partial<Omit<CreateUserInput, 'email'>>;

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Array<{
    field: string;
    message: string;
  }>;
}

// Pagination types
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
// Environment types
export interface EnvConfig {
  DATABASE_URL: string;
  PORT: number;
  NODE_ENV: 'development' | 'production' | 'test';
  JWT_SECRET: string;
}

// API Error types
export interface ApiError {
  code: string;
  message: string;
  details?: any;
}

export interface ApiErrorResponse {
  error: ApiError;
}

// Request context types
export interface RequestContext {
  reqId: string;
  user?: {
    id: string;
    email: string;
    role: Role;
    isActive: boolean;
  };
  startTime?: Date;
}

// Authentication types
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface JwtPayload {
  userId: string;
  email: string;
  role: Role;
  iat: number;
  exp: number;
}

// Service response types
export type ServiceResult<T> = {
  success: true;
  data: T;
} | {
  success: false;
  error: ApiError;
};

// Validation types
export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

// Database transaction types
export type TransactionClient = any; // Will be properly typed with Prisma client

// Search and filter types (for future use)
export interface SearchParams {
  query?: string;
  filters?: Record<string, any>;
  sort?: {
    field: string;
    direction: 'asc' | 'desc';
  };
}
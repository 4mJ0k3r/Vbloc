/**
 * Base error class for profile-related operations
 */
export class ProfileError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public field?: string
  ) {
    super(message);
    this.name = 'ProfileError';
  }
}

/**
 * Profile not found error
 */
export class ProfileNotFoundError extends ProfileError {
  constructor(identifier?: string) {
    const message = identifier 
      ? `Profile not found for: ${identifier}`
      : 'Profile not found';
    super(message, 404);
  }
}

/**
 * Profile access denied error
 */
export class ProfileAccessDeniedError extends ProfileError {
  constructor(reason?: string) {
    const message = reason 
      ? `Profile access denied: ${reason}`
      : 'Profile access denied';
    super(message, 403);
  }
}

/**
 * Profile validation error
 */
export class ProfileValidationError extends ProfileError {
  constructor(field: string, message: string) {
    super(`Validation failed for ${field}: ${message}`, 400, field);
  }
}

/**
 * Profile operation error
 */
export class ProfileOperationError extends ProfileError {
  constructor(operation: string, cause?: string) {
    const message = cause 
      ? `Failed to ${operation}: ${cause}`
      : `Failed to ${operation}`;
    super(message, 500);
  }
}

/**
 * Check if error is a profile-related error
 */
export function isProfileError(error: any): error is ProfileError {
  return error instanceof ProfileError;
}

/**
 * Create appropriate profile error from generic error
 */
export function createProfileError(error: any, operation: string): ProfileError {
  if (isProfileError(error)) {
    return error;
  }

  // Handle Prisma errors
  if (error.code === 'P2002') {
    return new ProfileValidationError('unique_constraint', 'Duplicate entry');
  }
  
  if (error.code === 'P2025') {
    return new ProfileNotFoundError();
  }

  // Generic operation error
  return new ProfileOperationError(operation, error.message);
}
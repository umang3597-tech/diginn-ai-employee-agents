/**
 * API Response Types
 * Matches the backend ApiResponse contract
 */

// Validation error detail from Zod
export interface ValidationDetail {
    field: string;
    message: string;
}

// API error structure
export interface ApiError {
    code: string;
    message: string;
    details?: ValidationDetail[];
}

// Standard API response wrapper
export interface ApiResponse<T> {
    success: boolean;
    data: T;
    error?: ApiError;
}

// Error codes matching backend
export const ErrorCodes = {
    AUTH_REQUIRED: 'AUTH_REQUIRED',
    ACCESS_DENIED: 'ACCESS_DENIED',
    RATE_LIMITED: 'RATE_LIMITED',
    VALIDATION_ERROR: 'VALIDATION_ERROR',
    NOT_FOUND: 'NOT_FOUND',
    SERVER_ERROR: 'SERVER_ERROR',
    // Auth controller error codes
    USER_EXISTS: 'USER_EXISTS',
    INVALID_DATA: 'INVALID_DATA',
    ACCOUNT_LOCKED: 'ACCOUNT_LOCKED',
    INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
    INVALID_TOKEN: 'INVALID_TOKEN',
    MISSING_EMAIL: 'MISSING_EMAIL',
    GOOGLE_AUTH_FAILED: 'GOOGLE_AUTH_FAILED',
    INVALID_RESET_TOKEN: 'INVALID_RESET_TOKEN',
    USER_NOT_FOUND: 'USER_NOT_FOUND',
} as const;

export type ErrorCode = typeof ErrorCodes[keyof typeof ErrorCodes];

// Rate limit event for inter-component communication
export interface RateLimitEvent {
    endpoint: string;
    retryAfter: number; // seconds
}

// Custom event name for rate limiting
export const RATE_LIMIT_EVENT = 'api:rate-limit';

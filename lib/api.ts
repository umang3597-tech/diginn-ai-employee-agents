import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { toast } from 'sonner';
import { ApiResponse, ApiError, ErrorCodes } from '@/types/api';
import { emitRateLimitEvent } from '@/hooks/useRateLimit';

const baseURL = process.env.NEXT_PUBLIC_API_URL || '/api';

const api = axios.create({
    baseURL: baseURL.endsWith('/api') ? baseURL : `${baseURL}/api`,
    headers: {
        'Content-Type': 'application/json',
    },
    // Enable cookies to be sent with requests (for HttpOnly auth cookies)
    withCredentials: true,
});

// Track the endpoint for rate limiting
let currentEndpoint = '';

// Request interceptor
api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        // Track endpoint for rate limit handling
        currentEndpoint = config.url || '';

        // Note: With HttpOnly cookies, we no longer need to manually attach tokens
        // The browser automatically sends cookies with each request when withCredentials is true

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for global error handling
api.interceptors.response.use(
    (response: AxiosResponse) => {
        // Successful response - pass through
        return response;
    },
    (error: AxiosError<ApiResponse<unknown>>) => {
        const status = error.response?.status;
        const errorData = error.response?.data?.error;

        // Handle 401 Unauthorized - Clear session and redirect to login
        if (status === 401) {
            handleAuthError('Your session has expired. Please log in again.');
            return Promise.reject(error);
        }

        // Handle 403 Forbidden (IDOR attempt) - Clear session and redirect
        if (status === 403) {
            handleAuthError('You do not have permission to access this resource.');
            return Promise.reject(error);
        }

        // Handle 404 with ACCESS_DENIED (hidden resource for IDOR protection)
        if (status === 404 && errorData?.code === ErrorCodes.ACCESS_DENIED) {
            handleAuthError('Resource not found or access denied.');
            return Promise.reject(error);
        }

        // Handle 429 Rate Limit - Emit event for UI cooldown
        if (status === 429) {
            const retryAfter = parseInt(error.response?.headers?.['retry-after'] || '60', 10);

            // Emit rate limit event for per-endpoint tracking
            emitRateLimitEvent(currentEndpoint, retryAfter);

            // Show toast notification
            toast.error('Too Many Requests', {
                description: `Please wait ${retryAfter} seconds before trying again.`,
                duration: 5000,
            });

            return Promise.reject(error);
        }

        // Handle 400 Validation Error - Let components handle field-level errors
        // The parseValidationErrors utility should be used in component error handlers
        if (status === 400 && errorData?.code === ErrorCodes.VALIDATION_ERROR) {
            // Don't show generic toast - let forms display field-specific errors
            return Promise.reject(error);
        }

        // Generic error toast for other errors
        if (status && status >= 400) {
            const message = errorData?.message || 'An unexpected error occurred';
            toast.error('Error', { description: message });
        }

        return Promise.reject(error);
    }
);

/**
 * Handle authentication errors by clearing session and redirecting
 */
function handleAuthError(message: string) {
    if (typeof window === 'undefined') return;

    // Skip if already on login page to prevent redirect loops
    if (window.location.pathname.includes('/rms/login')) return;

    // Clear any remaining local storage items
    localStorage.removeItem('authToken');
    localStorage.removeItem('restaurantId');
    localStorage.removeItem('userInfo');

    // Show toast
    toast.error('Session Expired', { description: message });

    // Redirect to login
    window.location.href = '/rms/login';
}

/**
 * Logout function - clears session and calls backend logout
 */
export async function logout() {
    try {
        await api.post('/auth/logout');
    } catch (error) {
        // Ignore errors during logout
    } finally {
        if (typeof window !== 'undefined') {
            localStorage.removeItem('authToken');
            localStorage.removeItem('restaurantId');
            localStorage.removeItem('userInfo');
            window.location.href = '/rms/login';
        }
    }
}

/**
 * Request a password reset OTP email
 */
export async function forgotPassword(email: string) {
    return api.post('/auth/forgot-password', { email });
}

/**
 * Verify the 6-digit OTP code
 */
export async function verifyOtp(email: string, otp: string) {
    return api.post('/auth/verify-otp', { email, otp });
}

/**
 * Reset password using the JWT reset token from OTP verification
 */
export async function resetPassword(resetToken: string, newPassword: string) {
    return api.post('/auth/reset-password', { resetToken, password: newPassword });
}

export default api;

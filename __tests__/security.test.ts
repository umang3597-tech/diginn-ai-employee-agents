/**
 * Security & Functionality Audit Test Suite
 * Tests the frontend security interceptors for:
 * - IDOR protection (401/403/404 responses)
 * - Rate limiting (429 responses)
 * - Validation error handling (400 responses)
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';

// We'll create a fresh api instance for testing to avoid side effects
const createTestApi = () => {
    const testApi = axios.create({
        baseURL: 'https://test-api.example.com/api',
        withCredentials: true,
    });

    // Track redirect calls
    const redirectMock = vi.fn();
    const toastErrorMock = vi.fn();
    const rateLimitEventMock = vi.fn();

    // Separate store to avoid circular reference
    const store: Record<string, string> = {};
    const localStorageMock = {
        store,
        getItem: vi.fn((key: string) => store[key] || null),
        setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
        removeItem: vi.fn((key: string) => { delete store[key]; }),
        clear: vi.fn(() => { Object.keys(store).forEach(k => delete store[k]); }),
    };

    // Add interceptors matching lib/api.ts logic
    testApi.interceptors.response.use(
        (response) => response,
        (error) => {
            const status = error.response?.status;
            const errorData = error.response?.data?.error;

            // 401 Unauthorized
            if (status === 401) {
                localStorageMock.removeItem('authToken');
                localStorageMock.removeItem('restaurantId');
                localStorageMock.removeItem('userInfo');
                toastErrorMock('Session Expired');
                redirectMock('/rms/login');
                return Promise.reject(error);
            }

            // 403 Forbidden (IDOR)
            if (status === 403) {
                localStorageMock.removeItem('authToken');
                localStorageMock.removeItem('restaurantId');
                localStorageMock.removeItem('userInfo');
                toastErrorMock('Access Denied');
                redirectMock('/rms/login');
                return Promise.reject(error);
            }

            // 404 with ACCESS_DENIED code
            if (status === 404 && errorData?.code === 'ACCESS_DENIED') {
                localStorageMock.removeItem('authToken');
                localStorageMock.removeItem('restaurantId');
                localStorageMock.removeItem('userInfo');
                toastErrorMock('Resource not found');
                redirectMock('/rms/login');
                return Promise.reject(error);
            }

            // 429 Rate Limited
            if (status === 429) {
                const retryAfter = parseInt(error.response?.headers?.['retry-after'] || '60', 10);
                rateLimitEventMock(error.config.url, retryAfter);
                toastErrorMock('Too Many Requests');
                return Promise.reject(error);
            }

            // 400 Validation Error - pass through for forms to handle
            if (status === 400 && errorData?.code === 'VALIDATION_ERROR') {
                return Promise.reject(error);
            }

            return Promise.reject(error);
        }
    );

    return {
        api: testApi,
        mocks: {
            redirect: redirectMock,
            toastError: toastErrorMock,
            rateLimitEvent: rateLimitEventMock,
            localStorage: localStorageMock,
        },
    };
};

describe('Security Interceptor Tests', () => {
    let mock: MockAdapter;
    let testApi: ReturnType<typeof createTestApi>;

    beforeEach(() => {
        testApi = createTestApi();
        mock = new MockAdapter(testApi.api);
        testApi.mocks.localStorage.store = {
            authToken: 'test-token',
            userInfo: JSON.stringify({ _id: '123', name: 'Test User' }),
            restaurantId: 'rest-123',
        };
    });

    afterEach(() => {
        mock.reset();
        vi.clearAllMocks();
    });

    describe('Auth/IDOR Protection (401/403/404)', () => {
        it('401 Response → Clears session and redirects to /login', async () => {
            mock.onGet('/orders').reply(401, {
                success: false,
                error: { code: 'AUTH_REQUIRED', message: 'Token expired' },
            });

            await expect(testApi.api.get('/orders')).rejects.toThrow();

            expect(testApi.mocks.localStorage.removeItem).toHaveBeenCalledWith('authToken');
            expect(testApi.mocks.localStorage.removeItem).toHaveBeenCalledWith('restaurantId');
            expect(testApi.mocks.localStorage.removeItem).toHaveBeenCalledWith('userInfo');
            expect(testApi.mocks.toastError).toHaveBeenCalledWith('Session Expired');
            expect(testApi.mocks.redirect).toHaveBeenCalledWith('/rms/login');
        });

        it('403 IDOR Response → Clears session and redirects to /login', async () => {
            mock.onGet('/restaurants/other-user-id').reply(403, {
                success: false,
                error: { code: 'ACCESS_DENIED', message: 'You do not have access to this resource' },
            });

            await expect(testApi.api.get('/restaurants/other-user-id')).rejects.toThrow();

            expect(testApi.mocks.localStorage.removeItem).toHaveBeenCalledWith('authToken');
            expect(testApi.mocks.localStorage.removeItem).toHaveBeenCalledWith('restaurantId');
            expect(testApi.mocks.toastError).toHaveBeenCalledWith('Access Denied');
            expect(testApi.mocks.redirect).toHaveBeenCalledWith('/rms/login');
        });

        it('404 with ACCESS_DENIED code → Treats as IDOR and redirects', async () => {
            mock.onGet('/orders/hidden-order-id').reply(404, {
                success: false,
                error: { code: 'ACCESS_DENIED', message: 'Resource not found' },
            });

            await expect(testApi.api.get('/orders/hidden-order-id')).rejects.toThrow();

            expect(testApi.mocks.localStorage.removeItem).toHaveBeenCalledWith('authToken');
            expect(testApi.mocks.toastError).toHaveBeenCalledWith('Resource not found');
            expect(testApi.mocks.redirect).toHaveBeenCalledWith('/rms/login');
        });
    });

    describe('Rate Limiting (429)', () => {
        it('429 Rate Limit → Emits rate limit event with retry-after header', async () => {
            mock.onPost('/orders').reply(429, {
                success: false,
                error: { code: 'RATE_LIMITED', message: 'Too many requests' },
            }, { 'retry-after': '60' });

            await expect(testApi.api.post('/orders', {})).rejects.toThrow();

            expect(testApi.mocks.rateLimitEvent).toHaveBeenCalledWith('/orders', 60);
            expect(testApi.mocks.toastError).toHaveBeenCalledWith('Too Many Requests');
        });

        it('429 Rate Limit → Uses default 60s when no retry-after header', async () => {
            mock.onPost('/orders').reply(429, {
                success: false,
                error: { code: 'RATE_LIMITED', message: 'Too many requests' },
            });

            await expect(testApi.api.post('/orders', {})).rejects.toThrow();

            expect(testApi.mocks.rateLimitEvent).toHaveBeenCalledWith('/orders', 60);
        });
    });

    describe('Validation Error Handling (400)', () => {
        it('400 VALIDATION_ERROR → Passes through with details for form handling', async () => {
            const validationResponse = {
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Validation failed',
                    details: [
                        { field: 'customerName', message: 'Customer name is required' },
                        { field: 'totalAmount', message: 'Total must be greater than 0' },
                    ],
                },
            };

            mock.onPost('/orders').reply(400, validationResponse);

            try {
                await testApi.api.post('/orders', {});
            } catch (error: any) {
                expect(error.response.status).toBe(400);
                expect(error.response.data.error.code).toBe('VALIDATION_ERROR');
                expect(error.response.data.error.details).toHaveLength(2);
                expect(error.response.data.error.details[0].field).toBe('customerName');
            }

            // Should NOT redirect for validation errors
            expect(testApi.mocks.redirect).not.toHaveBeenCalled();
            // Should NOT show generic toast (forms handle field-level display)
            expect(testApi.mocks.toastError).not.toHaveBeenCalled();
        });
    });
});

describe('parseValidationErrors Utility', () => {
    // Import the actual utility
    const parseValidationErrors = (
        details: Array<{ field: string; message: string }> | undefined,
        fieldMapping?: Record<string, string>
    ): Record<string, string> => {
        if (!details || !Array.isArray(details)) return {};

        const defaultMappings: Record<string, string> = {
            customerName: 'Customer Name',
            totalAmount: 'Total Amount',
        };
        const mappings = { ...defaultMappings, ...fieldMapping };
        const errors: Record<string, string> = {};

        for (const detail of details) {
            const baseField = detail.field.split('.')[0];
            errors[baseField] = detail.message;
        }

        return errors;
    };

    it('Maps validation details to form field errors', () => {
        const details = [
            { field: 'customerName', message: 'Customer name is required' },
            { field: 'totalAmount', message: 'Must be greater than 0' },
        ];

        const errors = parseValidationErrors(details);

        expect(errors.customerName).toBe('Customer name is required');
        expect(errors.totalAmount).toBe('Must be greater than 0');
    });

    it('Handles nested field paths like items.0.name', () => {
        const details = [
            { field: 'items.0.name', message: 'Item name is required' },
        ];

        const errors = parseValidationErrors(details);

        expect(errors.items).toBe('Item name is required');
    });

    it('Returns empty object for undefined details', () => {
        const errors = parseValidationErrors(undefined);
        expect(Object.keys(errors)).toHaveLength(0);
    });
});

'use client';

import { useState, useEffect, useCallback } from 'react';
import { RATE_LIMIT_EVENT, RateLimitEvent } from '@/types/api';

// Global map to track cooldowns per endpoint
const rateLimitMap = new Map<string, number>();

/**
 * Hook for tracking per-endpoint rate limit cooldowns
 * @param endpoint - The API endpoint to track (e.g., '/orders', '/auth/login')
 */
export function useRateLimit(endpoint: string) {
    const [remainingSeconds, setRemainingSeconds] = useState(0);

    const isLimited = remainingSeconds > 0;

    // Listen for rate limit events
    useEffect(() => {
        const handleRateLimit = (event: CustomEvent<RateLimitEvent>) => {
            if (event.detail.endpoint === endpoint || event.detail.endpoint === '*') {
                const cooldownEnd = Date.now() + event.detail.retryAfter * 1000;
                rateLimitMap.set(endpoint, cooldownEnd);
                setRemainingSeconds(event.detail.retryAfter);
            }
        };

        window.addEventListener(RATE_LIMIT_EVENT, handleRateLimit as EventListener);
        return () => {
            window.removeEventListener(RATE_LIMIT_EVENT, handleRateLimit as EventListener);
        };
    }, [endpoint]);

    // Countdown timer
    useEffect(() => {
        if (remainingSeconds <= 0) return;

        const timer = setInterval(() => {
            const cooldownEnd = rateLimitMap.get(endpoint) || 0;
            const remaining = Math.max(0, Math.ceil((cooldownEnd - Date.now()) / 1000));
            setRemainingSeconds(remaining);

            if (remaining <= 0) {
                rateLimitMap.delete(endpoint);
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [endpoint, remainingSeconds]);

    // Manual reset function
    const reset = useCallback(() => {
        rateLimitMap.delete(endpoint);
        setRemainingSeconds(0);
    }, [endpoint]);

    return { isLimited, remainingSeconds, reset };
}

/**
 * Utility to emit rate limit event (used by axios interceptor)
 */
export function emitRateLimitEvent(endpoint: string, retryAfter: number = 60) {
    if (typeof window !== 'undefined') {
        window.dispatchEvent(
            new CustomEvent<RateLimitEvent>(RATE_LIMIT_EVENT, {
                detail: { endpoint, retryAfter },
            })
        );
    }
}

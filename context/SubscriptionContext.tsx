'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { subscriptionAPI, SubscriptionStatus } from '@/services/subscriptionAPI';

interface SubscriptionContextType {
    subscription: SubscriptionStatus | null;
    loading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
    isFeatureLocked: (feature: string) => boolean;
    isPlanAtLeast: (plan: 'free' | 'premium' | 'premium_plus') => boolean;
}

const PLAN_HIERARCHY = { free: 0, premium: 1, premium_plus: 2 };

export const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export function SubscriptionProvider({ children }: { children: ReactNode }) {
    const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const refresh = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await subscriptionAPI.getStatus();
            setSubscription(data);
        } catch (err: any) {
            // If 404 (no restaurant), default to free
            setSubscription({
                plan: 'free',
                status: 'none',
                billingCycle: 'monthly',
                currentPeriodEnd: null,
                limits: { devices: 1, orders: 450, features: ['basic_dashboard', 'basic_orders', 'basic_menu'] },
                usage: { devices: 0, orders: 0 },
            });
            setError(err?.response?.data?.message || null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        // Only fetch if we're in RMS context (has restaurantId)
        const restaurantId = typeof window !== 'undefined' ? localStorage.getItem('restaurantId') : null;
        if (restaurantId) {
            refresh();
        } else {
            setLoading(false);
        }
    }, [refresh]);

    const isFeatureLocked = useCallback((feature: string): boolean => {
        if (!subscription) return true;
        return !subscription.limits.features.includes(feature);
    }, [subscription]);

    const isPlanAtLeast = useCallback((plan: 'free' | 'premium' | 'premium_plus'): boolean => {
        if (!subscription) return false;
        return PLAN_HIERARCHY[subscription.plan] >= PLAN_HIERARCHY[plan];
    }, [subscription]);

    return (
        <SubscriptionContext.Provider value={{ subscription, loading, error, refresh, isFeatureLocked, isPlanAtLeast }}>
            {children}
        </SubscriptionContext.Provider>
    );
}

export function useSubscription() {
    const context = useContext(SubscriptionContext);
    if (context === undefined) {
        throw new Error('useSubscription must be used within a SubscriptionProvider');
    }
    return context;
}

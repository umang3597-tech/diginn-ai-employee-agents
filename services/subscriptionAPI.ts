import api from '@/lib/api';

export interface SubscriptionStatus {
    plan: 'free' | 'premium' | 'premium_plus';
    status: 'active' | 'past_due' | 'canceled' | 'trialing' | 'none';
    billingCycle: 'monthly' | 'yearly';
    currentPeriodEnd: string | null;
    limits: {
        devices: number;
        orders: number;
        features: string[];
    };
    usage: {
        devices: number;
        orders: number;
    };
}

export const subscriptionAPI = {
    /**
     * Get current subscription status and limits
     */
    getStatus: async (): Promise<SubscriptionStatus> => {
        const res = await api.get('/subscriptions/status');
        return res.data;
    },

    /**
     * Create a Stripe Checkout session and redirect
     */
    createCheckout: async (priceId: string): Promise<void> => {
        const res = await api.post('/subscriptions/checkout', { priceId });
        if (res.data?.url) {
            window.location.href = res.data.url;
        }
    },

    /**
     * Open Stripe Customer Portal for billing management
     */
    openPortal: async (): Promise<void> => {
        const res = await api.post('/subscriptions/portal');
        if (res.data?.url) {
            window.location.href = res.data.url;
        }
    },
};

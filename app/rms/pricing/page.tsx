'use client';

import { useState, useEffect, useContext } from 'react';
import { motion } from 'framer-motion';
import { X, Check, Monitor, BarChart3, UtensilsCrossed, Headphones, Code, QrCode } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { subscriptionAPI } from '@/services/subscriptionAPI';
import { SubscriptionContext } from '@/context/SubscriptionContext';
import { toast } from 'sonner';

const PLANS = {
    monthly: {
        free: { price: 0, priceId: '' },
        premium: { price: 29, priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_PREMIUM_MONTHLY || '' },
        premium_plus: { price: 79, priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_PLUS_MONTHLY || '' },
    },
    yearly: {
        free: { price: 0, priceId: '' },
        premium: { price: 23, priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_PREMIUM_YEARLY || '' },
        premium_plus: { price: 63, priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_PLUS_YEARLY || '' },
    },
};

// Main Pricing Page Component
function PricingContent() {
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
    const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
    const router = useRouter();

    // Check auth status without breaking rules of hooks
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    
    // Safely attempt to use subscription context (might not be wrapped if accessed directly outside dashboard)
    const subscriptionContext = useContext(SubscriptionContext);
    let currentPlan = 'free';
    
    if (subscriptionContext?.subscription?.plan) {
        currentPlan = subscriptionContext.subscription.plan;
    }

    useEffect(() => {
        setIsAuthenticated(!!localStorage.getItem('authToken'));
    }, []);

    const prices = PLANS[billingCycle];

    const handleAction = async (plan: 'free' | 'premium' | 'premium_plus') => {
        if (!isAuthenticated) {
            // Unauthenticated users go to onboarding flow
            const planKey = plan === 'free' ? 'free' : `${plan}_${billingCycle}`;
            router.push(`/rms/pricing/onboarding?plan=${planKey}`);
            return;
        }

        if (plan === 'free') return; // Downgrade needs manual support or different endpoint

        const priceId = prices[plan].priceId;
        if (!priceId) {
            toast.error('Configuration error', { description: 'Price ID not configured. Please contact support.' });
            return;
        }

        setLoadingPlan(plan);
        try {
            await subscriptionAPI.createCheckout(priceId);
        } catch (err: any) {
            toast.error('Checkout failed', { description: err?.response?.data?.message || 'Please try again.' });
            setLoadingPlan(null);
        }
    };

    return (
        <div className="min-h-screen bg-[#0a0e17] text-white">
            {/* Header */}
            <div className="flex justify-between items-center p-6">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-sm">D</div>
                    <span className="font-bold text-lg">Diginn RMS</span>
                </div>
                <button onClick={() => router.push(isAuthenticated ? '/rms' : '/')} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
                    <X size={20} />
                    Close
                </button>
            </div>

            {/* Title */}
            <div className="text-center py-12 px-4">
                <h1 className="text-4xl md:text-5xl font-bold mb-4">
                    <span className="text-theme-green">Unlock Your Restaurant&apos;s</span>
                    <br />Potential
                </h1>
                <p className="text-gray-400 text-lg max-w-md mx-auto">
                    Choose the plan that fits your growth. Upgrade anytime as you scale.
                </p>
            </div>

            {/* Billing Toggle */}
            <div className="flex justify-center mb-12">
                <div className="bg-white/10 rounded-full p-1 flex items-center">
                    <button
                        onClick={() => setBillingCycle('monthly')}
                        className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${billingCycle === 'monthly' ? 'bg-white/20 text-white' : 'text-gray-400'}`}
                    >
                        Monthly
                    </button>
                    <button
                        onClick={() => setBillingCycle('yearly')}
                        className={`px-6 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${billingCycle === 'yearly' ? 'bg-white/20 text-white' : 'text-gray-400'}`}
                    >
                        Yearly
                        <span className="bg-theme-green text-dark-bg text-xs font-bold px-2 py-0.5 rounded-full">SAVE 20%</span>
                    </button>
                </div>
            </div>

            {/* Pricing Cards */}
            <div className="max-w-5xl mx-auto px-6 pb-20 grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Free Plan */}
                <motion.div
                    whileHover={{ y: -4 }}
                    className="bg-white/5 border border-white/10 rounded-2xl p-8 flex flex-col"
                >
                    <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mb-6">
                        <Monitor size={24} className="text-gray-400" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">Free</h3>
                    <p className="text-gray-400 text-sm mb-6">Essential tools for small cafes or testing the waters.</p>
                    <div className="mb-8">
                        <span className="text-4xl font-bold">€0</span>
                        <span className="text-gray-400 ml-1">/month</span>
                    </div>
                    <div className="space-y-3 mb-8 flex-1">
                        <FeatureItem included>1 Device Connected</FeatureItem>
                        <FeatureItem included>Basic Monthly Sales Report</FeatureItem>
                        <FeatureItem included>Up to 450 Orders/mo</FeatureItem>
                        <FeatureItem>No Analytics Dashboard</FeatureItem>
                    </div>
                    <button
                        onClick={() => handleAction('free')}
                        disabled={isAuthenticated && currentPlan === 'free'}
                        className="w-full py-3 rounded-xl font-bold text-sm bg-theme-green text-dark-bg border border-theme-green hover:bg-green-400 transition-colors disabled:opacity-50"
                    >
                        {isAuthenticated ? (currentPlan === 'free' ? 'Current Plan' : 'Downgrade') : 'Start for Free'}
                    </button>
                </motion.div>

                {/* Premium Plan */}
                <motion.div
                    whileHover={{ y: -4 }}
                    className="bg-white/5 border border-white/10 rounded-2xl p-8 flex flex-col"
                >
                    <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center mb-6">
                        <BarChart3 size={24} className="text-emerald-400" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">Premium</h3>
                    <p className="text-gray-400 text-sm mb-6">Advanced insights for growing restaurants.</p>
                    <div className="mb-8">
                        <span className="text-4xl font-bold">€{prices.premium.price}</span>
                        <span className="text-gray-400 ml-1">/month</span>
                    </div>
                    <div className="space-y-3 mb-8 flex-1">
                        <FeatureItem included>3 Devices Connected</FeatureItem>
                        <FeatureItem included>Daily Analytics & Reports</FeatureItem>
                        <FeatureItem included>Full Dashboard Access</FeatureItem>
                        <FeatureItem included>Unlimited Orders</FeatureItem>
                    </div>
                    <button
                        onClick={() => handleAction('premium')}
                        disabled={isAuthenticated && currentPlan === 'premium'}
                        className="w-full py-3 rounded-xl font-bold text-sm bg-theme-green text-dark-bg hover:bg-green-400 transition-colors disabled:opacity-50"
                    >
                        {loadingPlan === 'premium' ? 'Redirecting...' : (isAuthenticated && currentPlan === 'premium' ? 'Current Plan' : (isAuthenticated ? 'Upgrade to Premium' : 'Select Premium'))}
                    </button>
                </motion.div>

                {/* Premium Plus Plan */}
                <motion.div
                    whileHover={{ y: -4 }}
                    className="bg-white/5 border-2 border-yellow-500/50 rounded-2xl p-8 flex flex-col relative"
                >
                    <div className="absolute -top-3 right-6 bg-yellow-500 text-dark-bg text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                        Best Value
                    </div>
                    <div className="w-12 h-12 bg-yellow-500/10 rounded-xl flex items-center justify-center mb-6">
                        <UtensilsCrossed size={24} className="text-yellow-400" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">Premium Plus</h3>
                    <p className="text-gray-400 text-sm mb-6">Complete power for high-volume venues.</p>
                    <div className="mb-8">
                        <span className="text-4xl font-bold">€{prices.premium_plus.price}</span>
                        <span className="text-gray-400 ml-1">/month</span>
                    </div>
                    <div className="space-y-3 mb-8 flex-1">
                        <FeatureItem included><strong>10 Devices</strong> Connected</FeatureItem>
                        <FeatureItem included>QR menu</FeatureItem>
                        <FeatureItem included>Kitchen & Waiter Display Views</FeatureItem>
                        <FeatureItem included>Priority 24/7 Support</FeatureItem>
                        <FeatureItem included>Custom API Integrations</FeatureItem>
                    </div>
                    <button
                        onClick={() => handleAction('premium_plus')}
                        disabled={isAuthenticated && currentPlan === 'premium_plus'}
                        className="w-full py-3 rounded-xl font-bold text-sm bg-yellow-500 text-dark-bg hover:bg-yellow-400 transition-colors disabled:opacity-50"
                    >
                        {loadingPlan === 'premium_plus' ? 'Redirecting...' : (isAuthenticated && currentPlan === 'premium_plus' ? 'Current Plan' : 'Select Premium Plus')}
                    </button>
                </motion.div>
            </div>

            {/* Footer */}
            <footer className="border-t border-white/10 py-6 px-6">
                <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-500">
                    <p>© {new Date().getFullYear()} Diginn RMS. All rights reserved.</p>
                    <div className="flex gap-6">
                        <a href="/privacy" className="hover:text-white transition-colors">Privacy Policy</a>
                        <a href="/terms" className="hover:text-white transition-colors">Terms of Service</a>
                        <a href="/help" className="hover:text-white transition-colors">Contact Support</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}

export default function PricingPage() {
    return <PricingContent />;
}

function FeatureItem({ children, included = false }: { children: React.ReactNode; included?: boolean }) {
    return (
        <div className={`flex items-center gap-2 text-sm ${included ? 'text-gray-300' : 'text-gray-600'}`}>
            {included ? (
                <Check size={16} className="text-theme-green flex-shrink-0" />
            ) : (
                <div className="w-4 h-4 rounded-full border border-gray-700 flex-shrink-0" />
            )}
            {children}
        </div>
    );
}

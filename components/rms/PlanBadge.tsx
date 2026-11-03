'use client';

import { useSubscription } from '@/context/SubscriptionContext';
import { Crown, Sparkles, Zap } from 'lucide-react';
import Link from 'next/link';

const PLAN_DISPLAY: Record<string, { label: string; color: string; bgColor: string; borderColor: string; icon: any }> = {
    free: {
        label: 'Free Plan',
        color: 'text-theme-green',
        bgColor: 'bg-theme-green/10',
        borderColor: 'border-theme-green/20',
        icon: Zap,
    },
    premium: {
        label: 'Premium',
        color: 'text-emerald-400',
        bgColor: 'bg-emerald-500/10',
        borderColor: 'border-emerald-500/20',
        icon: Crown,
    },
    premium_plus: {
        label: 'Premium Plus',
        color: 'text-yellow-400',
        bgColor: 'bg-yellow-500/10',
        borderColor: 'border-yellow-500/20',
        icon: Sparkles,
    },
};

export default function PlanBadge() {
    const { subscription, loading } = useSubscription();

    if (loading || !subscription) return null;

    const plan = PLAN_DISPLAY[subscription.plan] || PLAN_DISPLAY.free;
    const Icon = plan.icon;

    return (
        <Link href="/rms/pricing">
            <div className={`${plan.bgColor} ${plan.color} px-3 py-1.5 rounded-lg text-xs font-bold text-center border ${plan.borderColor} hover:opacity-80 transition-opacity cursor-pointer flex items-center justify-center gap-1.5`}>
                <Icon size={12} />
                {plan.label}
            </div>
        </Link>
    );
}

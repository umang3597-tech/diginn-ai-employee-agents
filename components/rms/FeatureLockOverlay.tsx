'use client';

import { Lock } from 'lucide-react';
import Link from 'next/link';
import { useSubscription } from '@/context/SubscriptionContext';

interface FeatureLockOverlayProps {
    feature: string;
    requiredPlan?: string;
    children: React.ReactNode;
    className?: string;
}

export default function FeatureLockOverlay({ feature, requiredPlan = 'Premium', children, className = '' }: FeatureLockOverlayProps) {
    const { isFeatureLocked } = useSubscription();

    if (!isFeatureLocked(feature)) {
        return <>{children}</>;
    }

    return (
        <div className={`relative ${className}`}>
            {/* Blurred content */}
            <div className="blur-[6px] pointer-events-none select-none opacity-50">
                {children}
            </div>

            {/* Glassmorphism overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-black/30 backdrop-blur-sm rounded-3xl border border-white/10">
                <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 text-center max-w-xs">
                    <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Lock size={24} className="text-gray-400" />
                    </div>
                    <p className="text-white font-semibold text-sm mb-1">
                        Upgrade to unlock
                    </p>
                    <p className="text-gray-400 text-xs mb-4">
                        Get full analytics and real-time tracking.
                    </p>
                    <Link
                        href="/rms/pricing"
                        className="inline-block bg-theme-green text-dark-bg font-bold px-5 py-2 rounded-xl text-sm hover:bg-green-400 transition-colors"
                    >
                        Upgrade to {requiredPlan}
                    </Link>
                </div>
            </div>
        </div>
    );
}

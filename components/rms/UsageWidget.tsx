'use client';

import { useSubscription } from '@/context/SubscriptionContext';
import { Monitor, ShoppingBag } from 'lucide-react';

export default function UsageWidget() {
    const { subscription } = useSubscription();

    if (!subscription || subscription.plan !== 'free') return null;

    const devicePct = Math.min((subscription.usage.devices / subscription.limits.devices) * 100, 100);
    const orderPct = subscription.limits.orders > 0
        ? Math.min((subscription.usage.orders / subscription.limits.orders) * 100, 100)
        : 0;

    const getBarColor = (pct: number) => {
        if (pct >= 90) return 'bg-red-500';
        if (pct >= 70) return 'bg-yellow-500';
        return 'bg-theme-green';
    };

    return (
        <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Free Plan Usage</h4>

            {/* Devices */}
            <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-400 flex items-center gap-1.5">
                        <Monitor size={12} />
                        Devices:
                    </span>
                    <span className="text-white font-medium">
                        {subscription.usage.devices}/{subscription.limits.devices}
                    </span>
                </div>
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                        className={`h-full rounded-full transition-all ${getBarColor(devicePct)}`}
                        style={{ width: `${devicePct}%` }}
                    />
                </div>
            </div>

            {/* Orders */}
            <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-400 flex items-center gap-1.5">
                        <ShoppingBag size={12} />
                        Monthly Orders:
                    </span>
                    <span className="text-white font-medium">
                        {subscription.usage.orders}/{subscription.limits.orders === -1 ? '∞' : subscription.limits.orders}
                    </span>
                </div>
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                        className={`h-full rounded-full transition-all ${getBarColor(orderPct)}`}
                        style={{ width: `${orderPct}%` }}
                    />
                </div>
            </div>
        </div>
    );
}

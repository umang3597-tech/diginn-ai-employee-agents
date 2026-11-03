'use client';

import { useEffect, useState, useContext } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { SubscriptionContext } from '@/context/SubscriptionContext';

export default function PricingSuccessPage() {
    const router = useRouter();
    const subscriptionContext = useContext(SubscriptionContext);
    const [countdown, setCountdown] = useState(5);

    useEffect(() => {
        // Refresh subscription data if context exists
        if (subscriptionContext?.refresh) {
            subscriptionContext.refresh();
        }

        // Countdown redirect
        const timer = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    router.push('/rms');
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [subscriptionContext, router]);

    return (
        <div className="min-h-screen bg-[#0a0e17] flex items-center justify-center px-4">
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', duration: 0.6 }}
                className="text-center max-w-md"
            >
                {/* Success Icon */}
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                    className="w-20 h-20 bg-theme-green/20 rounded-full flex items-center justify-center mx-auto mb-6"
                >
                    <CheckCircle2 size={40} className="text-theme-green" />
                </motion.div>

                {/* Sparkles */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="flex items-center justify-center gap-2 mb-4"
                >
                    <Sparkles size={20} className="text-yellow-400" />
                    <span className="text-yellow-400 font-semibold text-sm uppercase tracking-wider">Upgrade Complete</span>
                    <Sparkles size={20} className="text-yellow-400" />
                </motion.div>

                <h1 className="text-3xl font-bold text-white mb-3">
                    Welcome to Premium! 🎉
                </h1>
                <p className="text-gray-400 mb-8">
                    Your subscription has been activated. All premium features are now unlocked for your restaurant.
                </p>

                <button
                    onClick={() => router.push('/rms')}
                    className="bg-theme-green text-dark-bg font-bold px-8 py-3 rounded-xl hover:bg-green-400 transition-colors"
                >
                    Go to Dashboard
                </button>

                <p className="text-gray-600 text-sm mt-4">
                    Redirecting in {countdown}s...
                </p>
            </motion.div>
        </div>
    );
}

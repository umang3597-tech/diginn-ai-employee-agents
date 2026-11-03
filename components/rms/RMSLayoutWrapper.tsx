'use client';

import { usePathname } from 'next/navigation';
import Sidebar from '@/components/rms/Sidebar';
import { SubscriptionProvider } from '@/context/SubscriptionContext';

export default function RMSLayoutWrapper({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    // Pages where sidebar should be hidden
    const isAuthPage = pathname === '/rms/login' ||
        pathname === '/rms/signup' ||
        pathname?.startsWith('/rms/pricing') ||
        pathname === '/rms/set-password' ||
        pathname === '/rms/onboarding';

    if (isAuthPage) {
        return (
            <div className="min-h-screen bg-dark-bg text-white font-sans">
                {children}
            </div>
        );
    }

    return (
        <SubscriptionProvider>
            <div className="min-h-screen bg-dark-bg text-white font-sans flex">
                <Sidebar />
                <main className="flex-1 md:ml-64 p-4 md:p-8 overflow-y-auto">
                    {children}
                </main>
            </div>
        </SubscriptionProvider>
    );
}

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';

const MENU_ITEMS = [
    { name: 'Dashboard', href: '/owner', icon: '\u{1F4CA}' },
    { name: 'Bookings', href: '/owner/orders', icon: '\u{1F39F}\u{FE0F}' },
    { name: 'Experiences', href: '/owner/menu', icon: '\u{1F3AF}' },
    { name: 'Settings', href: '/owner/settings', icon: '\u{2699}\u{FE0F}' },
];

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    return (
        <div className="min-h-screen bg-dark-bg flex">
            <aside className="w-64 border-r border-dark-border hidden md:flex flex-col p-6 fixed h-full bg-dark-bg/50 backdrop-blur-xl">
                <div className="flex items-center gap-3 mb-10">
                    <div className="w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold text-xl">
                        D
                    </div>
                    <span className="text-xl font-bold text-white tracking-tight">DIGINN PARTNER</span>
                </div>

                <nav className="space-y-2 flex-grow">
                    {MENU_ITEMS.map((item) => {
                        const isActive = pathname === item.href;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all relative ${
                                    isActive
                                        ? 'text-white'
                                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                                }`}
                            >
                                {isActive && (
                                    <motion.div
                                        layoutId="activeOwnerNav"
                                        className="absolute inset-0 bg-primary-500/20 rounded-xl border border-primary-500/30"
                                        initial={false}
                                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                                    />
                                )}

                                <span className="relative z-10 text-xl">{item.icon}</span>
                                <span className="relative z-10 font-medium">{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="pt-6 border-t border-dark-border">
                    <div className="flex items-center gap-3 px-4">
                        <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-white font-semibold">
                            EP
                        </div>
                        <div>
                            <p className="text-white text-sm font-medium">Experience Provider</p>
                            <p className="text-gray-500 text-xs">owner@diginn.com</p>
                        </div>
                    </div>
                </div>
            </aside>

            <main className="flex-grow md:ml-64 p-8">
                {children}
            </main>
        </div>
    );
}

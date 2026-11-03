'use client';

import {
    LayoutDashboard,
    ShoppingBag,
    UtensilsCrossed,
    Image as ImageIcon,
    Settings,
    LogOut,
    Menu
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import PlanBadge from '@/components/rms/PlanBadge';
import UsageWidget from '@/components/rms/UsageWidget';

const MENU_ITEMS = [
    { label: 'Overview', icon: LayoutDashboard, href: '/rms' },
    { label: 'Orders', icon: ShoppingBag, href: '/rms/orders' },
    { label: 'Menu', icon: UtensilsCrossed, href: '/rms/menu' },
    // { label: 'Photos', icon: ImageIcon, href: '/rms/photos' }, // Future
    { label: 'Settings', icon: Settings, href: '/rms/settings' },
];

export default function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    // Fetch Profile for Sidebar
    const { data: restaurant } = useQuery({
        queryKey: ['restaurantProfile'],
        queryFn: async () => {
            const id = localStorage.getItem('restaurantId');
            if (!id) return null;
            const res = await api.get(`/restaurants/${id}`);
            return res.data;
        }
    });

    const handleSignOut = () => {
        localStorage.removeItem('authToken');
        localStorage.removeItem('restaurantId');
        router.push('/rms/login');
    };

    return (
        <>
            {/* ... Mobile Toggle & Backdrop ... */}

            <button
                onClick={() => setIsMobileOpen(true)}
                className="md:hidden fixed top-4 left-4 z-50 bg-theme-dark/80 backdrop-blur-md p-2 rounded-lg border border-white/10 text-white"
            >
                <Menu size={24} />
            </button>

            <AnimatePresence>
                {isMobileOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsMobileOpen(false)}
                        className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar Container */}
            <motion.aside
                className={cn(
                    "fixed top-0 left-0 h-screen bg-theme-dark border-r border-white/5 w-64 z-50 transition-transform duration-300 ease-in-out md:translate-x-0",
                    isMobileOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                <div className="flex flex-col h-full p-6">
                    {/* Logo */}
                    <div className="flex items-center gap-3 mb-10 text-white">
                        <div className="w-8 h-8 bg-theme-green rounded-lg flex items-center justify-center">
                            <UtensilsCrossed size={16} className="text-dark-bg" />
                        </div>
                        <span className="font-bold text-lg tracking-wide">Diginn RMS</span>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 space-y-2">
                        {MENU_ITEMS.map((item) => {
                            const isActive = pathname === item.href;

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setIsMobileOpen(false)}
                                    className={cn(
                                        "flex items-center gap-3 px-4 py-3 rounded-xl transition-all group relative",
                                        isActive
                                            ? "text-white font-medium"
                                            : "text-gray-400 hover:text-white hover:bg-white/5"
                                    )}
                                >
                                    {isActive && (
                                        <motion.div
                                            layoutId="activeTab"
                                            className="absolute inset-0 bg-theme-green/10 border-r-2 border-theme-green rounded-r-none rounded-l-xl opacity-100"
                                        />
                                    )}
                                    <item.icon
                                        size={20}
                                        className={cn(
                                            "relative z-10 transition-colors",
                                            isActive ? "text-theme-green" : "group-hover:text-white"
                                        )}
                                    />
                                    <span className="relative z-10">{item.label}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Footer / User */}
                    <div className="border-t border-white/5 pt-6 space-y-4">
                        <PlanBadge />
                        <UsageWidget />
                        
                        <div className="bg-white/5 p-4 rounded-xl flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-theme-green to-blue-500 overflow-hidden">
                                <div className="w-full h-full flex items-center justify-center bg-theme-green text-dark-bg font-bold text-lg">
                                    {(restaurant?.name || 'U').charAt(0)}
                                </div>
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="text-sm font-bold text-white truncate">{restaurant?.name || 'Loading...'}</h4>
                                <p className="text-xs text-gray-400 truncate">Restaurant Owner</p>
                            </div>
                        </div>

                        <button
                            onClick={handleSignOut}
                            className="w-full flex items-center justify-center gap-2 text-gray-400 hover:text-red-400 transition-colors text-sm py-2"
                        >
                            <LogOut size={16} />
                            Sign Out
                        </button>
                    </div>
                </div>
            </motion.aside >
        </>
    );
}

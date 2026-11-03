'use client';

import Link from 'next/link';
import { useState, Suspense, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { CATEGORIES } from '@/constants/categories';

import ThemeToggle from "@/components/ui/ThemeToggle";
import LanguageSelector from "@/components/ui/LanguageSelector";
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { User, LogOut, UserCircle } from 'lucide-react';
import { createPortal } from 'react-dom';

function UserMenu() {
    const { user, logout, loading } = useAuth();
    const { t } = useLanguage();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    if (loading) return <div className="w-10 h-10 bg-white/10 rounded-full animate-pulse"></div>;

    if (!user) {
        return (
            <>
                <Link href="/login" className="text-sm font-bold text-white hover:text-theme-green transition-colors">
                    {t('auth.signin')}
                </Link>
                <Link href="/signup" className="bg-theme-green hover:bg-theme-green/90 text-white px-6 py-2.5 rounded-full text-sm font-bold shadow-[0_4px_14px_0_rgba(65,196,133,0.39)] transition-all">
                    {t('auth.signup')}
                </Link>
            </>
        );
    }

    return (
        <div className="relative">
            <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 focus:outline-none"
            >
                {user.avatar ? (
                    <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-10 h-10 rounded-full border-2 border-white/10 hover:border-theme-green transition-colors object-cover"
                    />
                ) : (
                    <div className="w-10 h-10 rounded-full bg-theme-green/20 flex items-center justify-center text-theme-green border-2 border-white/10 hover:border-theme-green transition-colors">
                        <span className="font-bold text-lg">{user.name.charAt(0).toUpperCase()}</span>
                    </div>
                )}
            </button>

            <AnimatePresence>
                {isDropdownOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-2 w-48 glass-panel rounded-xl shadow-xl overflow-hidden py-1 z-50"
                    >
                        <div className="px-4 py-2 border-b border-white/10">
                            <p className="text-sm font-bold text-white truncate">{user.name}</p>
                            <p className="text-xs text-gray-400 truncate">{user.email}</p>
                        </div>
                        <Link
                            href="/profile"
                            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
                            onClick={() => setIsDropdownOpen(false)}
                        >
                            <UserCircle size={16} />
                            {t('auth.profile')}
                        </Link>
                        <button
                            onClick={() => {
                                setIsDropdownOpen(false);
                                logout();
                            }}
                            className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-white/10 hover:text-red-300 transition-colors text-left"
                        >
                            <LogOut size={16} />
                            {t('auth.signout')}
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function UserMenuMobile() {
    const { user, logout, loading } = useAuth();
    const { t } = useLanguage();

    if (loading) return null;

    if (!user) {
        return (
            <div className="flex flex-col gap-2">
                <Link href="/login" className="text-center text-gray-300 hover:text-white p-2 font-bold">{t('auth.signin')}</Link>
                <Link href="/signup" className="bg-theme-green text-center py-2.5 rounded-xl text-white font-bold shadow-lg">{t('auth.signup')}</Link>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-2">
            <Link href="/profile" className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 text-white">
                {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full" />
                ) : (
                    <div className="w-8 h-8 rounded-full bg-theme-green/20 flex items-center justify-center text-theme-green font-bold">
                        {user.name.charAt(0)}
                    </div>
                )}
                <div className="flex flex-col">
                    <span className="font-bold text-sm">{user.name}</span>
                    <span className="text-xs text-gray-400">{t('auth.viewProfile')}</span>
                </div>
            </Link>
            <button
                onClick={logout}
                className="flex items-center gap-2 p-2 rounded-lg text-red-400 hover:bg-white/5 transition-colors w-full text-left"
            >
                <LogOut size={18} />
                <span className="font-medium">{t('auth.signout')}</span>
            </button>
        </div>
    );
}

function HeaderContent() {
    const [isOpen, setIsOpen] = useState(false);
    const { cart } = useCart();
    const { t } = useLanguage();
    const pathname = usePathname();
    const router = useRouter();
    const searchParams = useSearchParams();

    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;

        const handleInteraction = (e: Event) => {
            // If scroll, always close
            if (e.type === 'scroll') {
                setIsOpen(false);
                return;
            }

            // If click/touch, check if outside
            // We ignore clicks on the toggle button itself to avoid conflict with its own onClick handler
            const target = e.target as HTMLElement;
            if (menuRef.current && !menuRef.current.contains(target) && !target.closest('.mobile-menu-toggle')) {
                setIsOpen(false);
            }
        };

        window.addEventListener('scroll', handleInteraction);
        document.addEventListener('mousedown', handleInteraction);
        document.addEventListener('touchstart', handleInteraction);

        return () => {
            window.removeEventListener('scroll', handleInteraction);
            document.removeEventListener('mousedown', handleInteraction);
            document.removeEventListener('touchstart', handleInteraction);
        };
    }, [isOpen]);

    // Hide Header on RMS pages
    if (pathname?.startsWith('/rms')) return null;

    // Check if we are on the explore page
    const isExplorePage = pathname === '/explore';
    const activeCategory = searchParams?.get('category') || 'all';

    const handleCategorySelect = (categoryId: string) => {
        if (categoryId === 'live_fest_movies') {
            router.push('/explore/events');
            setIsOpen(false);
            return;
        }

        const params = new URLSearchParams(searchParams?.toString());
        if (categoryId === 'all') {
            params.delete('category');
        } else {
            params.set('category', categoryId);
        }
        router.push(`/explore?${params.toString()}`);
        setIsOpen(false);
    };



    return (
        <header className="fixed top-0 left-0 right-0 z-50 px-4 py-3 md:px-8">
            <nav className="glass-panel rounded-2xl px-6 py-3 flex items-center justify-between">
                {/* Logo */}
                {/* Logo */}

                <Link href="/" className="flex items-center gap-2 relative group">
                    <div className="text-2xl font-bold text-theme-yellow tracking-tight font-sans z-20 relative">
                        DIGINN
                    </div>

                </Link>

                {/* Nav Links */}
                <div className="hidden md:flex items-center gap-8">
                    <Link href="/explore" className="text-sm font-medium text-gray-300 hover:text-theme-green transition-colors">
                        {t('nav.explore')}
                    </Link>
                    <Link href="/explore" className="text-sm font-medium text-gray-300 hover:text-theme-green transition-colors">
                        {t('nav.restaurants')}
                    </Link>
                    <Link href="/location" className="text-sm font-medium text-gray-300 hover:text-theme-green transition-colors">
                        {t('nav.location')}
                    </Link>
                </div>

                {/* Mobile Theme Toggle */}
                <div className="md:hidden flex items-center gap-2">
                    <LanguageSelector />
                    <ThemeToggle />
                </div>

                {/* Actions */}
                <div className="hidden md:flex items-center gap-6">
                    <LanguageSelector />
                    <ThemeToggle />
                    <Link href="/checkout" className="relative p-2 text-gray-300 hover:text-white transition-colors">
                        <div className="bg-white text-black p-2 rounded-xl">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                            </svg>
                        </div>
                        {cart && cart.length > 0 && (
                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-theme-red rounded-full text-[10px] flex items-center justify-center text-white font-bold border-2 border-theme-black">
                                {cart.length}
                            </span>
                        )}
                    </Link>
                    <UserMenu />
                </div>

                {/* Mobile Menu Button */}
                <button
                    className="md:hidden text-white p-2 mobile-menu-toggle"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    <div className="w-6 h-0.5 bg-white mb-1.5"></div>
                    <div className="w-6 h-0.5 bg-white mb-1.5"></div>
                    <div className="w-6 h-0.5 bg-white"></div>
                </button>
            </nav>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        ref={menuRef}
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.95 }}
                        className="absolute top-20 left-4 right-4 glass-panel rounded-2xl p-4 md:hidden flex flex-col gap-4 max-h-[80vh] overflow-y-auto"
                    >
                        {/* Mobile Links */}
                        <div className="flex flex-col gap-2 border-b border-white/10 pb-4">
                            <Link href="/explore" onClick={() => setIsOpen(false)} className="text-gray-300 hover:text-theme-green p-2 font-medium">{t('nav.explore')}</Link>
                            <Link href="/explore" onClick={() => setIsOpen(false)} className="text-gray-300 hover:text-theme-green p-2 font-medium">{t('nav.restaurants')}</Link>
                            <Link href="/location" onClick={() => setIsOpen(false)} className="text-gray-300 hover:text-theme-green p-2 font-medium">{t('nav.location')}</Link>
                            <Link href="/checkout" onClick={() => setIsOpen(false)} className="text-gray-300 hover:text-theme-green p-2 font-medium">{t('nav.cart')} ({cart?.length || 0})</Link>
                        </div>

                        {/* Explore Page Filters (Visible on Explore AND Home page) */}
                        {(isExplorePage || pathname === '/') && (
                            <div className="flex flex-col gap-2 border-b border-white/10 pb-4">
                                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider px-2 mb-1">{t('filters.categories')}</h3>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        onClick={() => handleCategorySelect('all')}
                                        className={`p-2 rounded-lg text-sm font-medium transition-all text-left ${activeCategory === 'all'
                                            ? 'bg-theme-green text-white'
                                            : 'bg-white/5 text-gray-300 hover:bg-white/10'
                                            }`}
                                    >
                                        🍽️ {t('filters.all')}
                                    </button>
                                    {CATEGORIES.map((cat) => (
                                        <button
                                            key={cat.id}
                                            onClick={() => handleCategorySelect(cat.id)}
                                            className={`p-2 rounded-lg text-sm font-medium transition-all text-left ${activeCategory === cat.id
                                                ? 'bg-theme-green text-white'
                                                : 'bg-white/5 text-gray-300 hover:bg-white/10'
                                                }`}
                                        >
                                            {cat.iconEmoji || '🍽️'} {cat.name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="border-t border-white/10 pt-4">
                            <UserMenuMobile />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header >
    );
}

// Wrap in Suspense because we use useSearchParams
export default function Header() {
    return (
        <Suspense fallback={<header className="fixed top-0 left-0 right-0 z-50 px-4 py-3 md:px-8"><nav className="glass-panel rounded-2xl px-6 py-3 h-[72px]"></nav></header>}>
            <HeaderContent />
        </Suspense>
    );
}

'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import ExpandableFilters from '@/components/explore/ExpandableFilters';
import RestaurantCard from '@/components/explore/RestaurantCard';
import FoodFactory from '@/components/explore/FoodFactory';
import InlineConveyor from '@/components/explore/InlineConveyor';
import RegionFilter from '@/components/explore/RegionFilter';
import { motion } from 'framer-motion';

import FoodLoader from '@/components/ui/FoodLoader';

import { useLanguage } from '@/context/LanguageContext';

// Mock data for fallback if API fails
// MOCK_RESTAURANTS removed to force real data usage

function ExploreContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { t } = useLanguage();
    const activeCategory = searchParams.get('category') || 'all';

    const activeRegion = searchParams.get('region') || 'all';

    const [restaurants, setRestaurants] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({ total: 0, pages: 1 });

    const setActiveCategory = (category: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (category === 'all') {
            params.delete('category');
        } else {
            params.set('category', category);
        }
        setPage(1); // Reset to page 1
        router.push(`/explore?${params.toString()}`, { scroll: false });
    };

    const setActiveRegion = (region: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (region === 'all') {
            params.delete('region');
        } else {
            params.set('region', region);
        }
        setPage(1); // Reset to page 1
        router.push(`/explore?${params.toString()}`, { scroll: false });
    };

    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= pagination.pages) {
            setPage(newPage);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    useEffect(() => {
        console.log("HARD_DEBUG: API_URL=", process.env.NEXT_PUBLIC_API_URL, "NODE_ENV=", process.env.NODE_ENV);
        const fetchRestaurants = async () => {
            setLoading(true);
            try {
                const params = new URLSearchParams();
                if (activeCategory !== 'all') params.append('category', activeCategory);
                if (activeRegion !== 'all') params.append('region', activeRegion);
                if (searchQuery) params.append('search', searchQuery);
                params.append('page', page.toString());
                params.append('limit', '12');

                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://diginn-backend.vercel.app'}/api/restaurants?${params.toString()}`);
                if (!res.ok) {
                    console.warn('API returned error status:', res.status);
                    throw new Error(`HTTP error! status: ${res.status}`);
                }
                const data = await res.json();

                if (data.restaurants && Array.isArray(data.restaurants)) {
                    setRestaurants(data.restaurants);
                    setPagination(data.pagination);
                    console.log(`Loaded ${data.restaurants.length} restaurants from API`);
                } else if (Array.isArray(data)) {
                    // Fallback for old API structure if needed
                    setRestaurants(data);
                    setPagination({ total: data.length, pages: 1 });
                } else {
                    console.warn('Invalid data returned from API');
                    setRestaurants([]);
                }
            } catch (error) {
                console.error('Error fetching restaurants:', error);
                setRestaurants([]); // Fallback to empty list
            } finally {
                setLoading(false);
            }
        };

        const debounce = setTimeout(() => {
            fetchRestaurants();
        }, 500);

        return () => clearTimeout(debounce);
    }, [activeCategory, activeRegion, searchQuery, page]);

    return (
        <main className="min-h-screen pt-4 pb-12 px-4 md:px-8 relative overflow-hidden">
            {/* Background Factory Animation */}
            <FoodFactory />

            <div className="max-w-7xl mx-auto relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 text-gradient">
                        {t('explore.title')}
                    </h1>
                    <p className="text-[var(--text-secondary)] text-lg max-w-2xl mb-8">
                        {t('explore.subtitle')}
                    </p>

                    <div className="flex flex-col md:flex-row gap-4 mb-8">
                        {/* Search Bar */}
                        <div className="relative flex-grow max-w-2xl">
                            <input
                                type="text"
                                placeholder={t('filters.searchPlaceholder')}
                                value={searchQuery}
                                onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                                className="w-full bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-full px-6 py-4 pl-14 text-[var(--text-primary)] focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 backdrop-blur-xl transition-all"
                            />
                            {/* ... icon ... */}
                        </div>
                    </div>

                    {/* Region Filter */}
                    <div className="mb-6">
                        <RegionFilter activeRegion={activeRegion} setActiveRegion={setActiveRegion} />
                    </div>

                </motion.div>

                {/* Filters and Conveyor Layout */}
                <div className="flex flex-col gap-8 mt-8 mb-12">
                    {/* Expandable Filters (Categories) - Full Width */}
                    <div className="w-full">
                        <ExpandableFilters
                            activeCategory={activeCategory}
                            setActiveCategory={setActiveCategory}
                        />
                    </div>

                    {/* Inline Conveyor Belt - Centered */}
                    <div className="w-full flex justify-center py-4">
                        <div className="w-full">
                            <InlineConveyor />
                        </div>
                    </div>
                </div>


                {loading ? (
                    <div className="flex items-center justify-center min-h-[400px]">
                        <FoodLoader />
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {restaurants.length > 0 ? (
                                restaurants.map((restaurant) => (
                                    <motion.div
                                        key={restaurant._id || restaurant.location_id}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        <RestaurantCard restaurant={restaurant} />
                                    </motion.div>
                                ))
                            ) : (
                                <div className="col-span-full text-center py-20 text-gray-400">
                                    <p className="text-xl">{t('explore.noResults')}</p>
                                    <button
                                        onClick={() => { setActiveCategory('all'); setActiveRegion('all'); setSearchQuery(''); setPage(1); }}
                                        className="mt-4 text-primary-400 hover:text-white underline"
                                    >
                                        {t('explore.clearFilters')}
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Pagination Controls */}
                        {restaurants.length > 0 && pagination.pages > 1 && (
                            <div className="flex justify-center items-center gap-4 mt-12">
                                <button
                                    onClick={() => handlePageChange(page - 1)}
                                    disabled={page === 1}
                                    className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/10 transition-all font-medium"
                                >
                                    {t('explore.previous')}
                                </button>

                                <span className="text-gray-400 text-sm font-medium">
                                    {t('explore.page')} <span className="text-white">{page}</span> {t('explore.of')} <span className="text-white">{pagination.pages}</span>
                                </span>

                                <button
                                    onClick={() => handlePageChange(page + 1)}
                                    disabled={page === pagination.pages}
                                    className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/10 transition-all font-medium"
                                >
                                    {t('explore.next')}
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </main>
    );
}

export default function Explore() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center min-h-screen">
                <FoodLoader />
            </div>
        }>
            <ExploreContent />
        </Suspense>
    );
}

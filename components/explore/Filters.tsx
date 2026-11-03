'use client';

import { AnimatePresence, motion } from 'framer-motion';
import Image from 'next/image';
import React, { useState } from 'react';
import 'swiper/css';
import { useRouter } from 'next/navigation';

const CATEGORIES = [
    {
        id: 'single',
        name: 'Single',
        icon: 'https://cdn-icons-png.flaticon.com/512/1077/1077114.png',
        image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80',
        color: 'from-blue-500/20 to-cyan-500/20'
    },
    {
        id: 'couple',
        name: 'Couple Dine',
        icon: 'https://cdn-icons-png.flaticon.com/512/2936/2936758.png',
        image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&q=80',
        color: 'from-pink-500/20 to-rose-500/20'
    },
    {
        id: 'family',
        name: 'Family',
        icon: 'https://cdn-icons-png.flaticon.com/512/3059/3059518.png',
        image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80',
        color: 'from-amber-500/20 to-orange-500/20'
    },
    {
        id: 'group',
        name: 'Group Gathering',
        icon: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png',
        image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80',
        color: 'from-purple-500/20 to-indigo-500/20'
    },
    {
        id: 'corporate',
        name: 'Corporate & Parties',
        icon: 'https://cdn-icons-png.flaticon.com/512/1256/1256650.png',
        image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&q=80',
        color: 'from-slate-500/20 to-gray-500/20'
    },
    {
        id: 'events',
        name: 'Live Fest & Movies',
        icon: 'https://cdn-icons-png.flaticon.com/512/2503/2503508.png',
        image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80',
        color: 'from-red-500/20 to-yellow-500/20'
    },
];

interface FiltersProps {
    activeCategory: string;
    setActiveCategory: (category: string) => void;
    searchQuery: string;
    setSearchQuery: (query: string) => void;
}

export default function Filters({ activeCategory, setActiveCategory, searchQuery, setSearchQuery }: FiltersProps) {
    return (
        <div className="space-y-8 mb-12">
            {/* Search Bar */}
            <div className="relative max-w-2xl mx-auto">
                <input
                    type="text"
                    placeholder="Search restaurants, cuisines, or locations..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-dark-surface/50 border border-white/10 rounded-full px-6 py-4 pl-14 text-white focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 backdrop-blur-xl transition-all"
                />
                <svg
                    className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
            </div>

            {/* Expandable Category Cards */}
            <ExpandableCategoryTabs
                categories={CATEGORIES}
                activeCategory={activeCategory}
                setActiveCategory={setActiveCategory}
            />
        </div>
    );
}

function ExpandableCategoryTabs({
    categories,
    activeCategory,
    setActiveCategory
}: {
    categories: typeof CATEGORIES,
    activeCategory: string,
    setActiveCategory: (id: string) => void
}) {
    const router = useRouter();

    const [hoveredIndex, setHoveredIndex] = useState<number | null>(
        categories.findIndex(cat => cat.id === activeCategory) ?? 0
    );

    React.useEffect(() => {
        const activeIndex = categories.findIndex(cat => cat.id === activeCategory);
        if (activeIndex !== -1) {
            setHoveredIndex(activeIndex);
        }
    }, [activeCategory, categories]);

    return (
        <motion.div
            initial={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="relative w-full"
        >
            <div className="flex w-full items-center justify-start md:justify-center gap-2 overflow-x-auto md:overflow-visible px-4 md:px-0 pb-4 md:pb-0 no-scrollbar snap-x snap-mandatory md:snap-none">
                {categories.map((category, index) => (
                    <motion.div
                        key={category.id}
                        className="relative cursor-pointer overflow-hidden rounded-3xl group flex-shrink-0 snap-center"
                        initial={{ width: "5rem", height: "20rem" }}
                        animate={{
                            width: hoveredIndex === index ? "20rem" : "5rem",
                            height: "20rem",
                        }}
                        transition={{ duration: 0.4, ease: "easeInOut" }}
                        onClick={() => {
                            if (category.id === 'events') {
                                router.push('/explore/events');
                                return;
                            }
                            setActiveCategory(category.id);
                        }}
                        onHoverStart={() => setHoveredIndex(index)}
                    >
                        {/* Background Image */}
                        <div className="absolute inset-0">
                            <Image
                                src={category.image}
                                alt={category.name}
                                fill
                                className="object-cover"
                            />
                        </div>

                        {/* Gradient Overlay */}
                        <div className={`absolute inset-0 bg-gradient-to-t ${category.color} opacity-60 group-hover:opacity-40 transition-opacity duration-300`}></div>

                        {/* Active/Hover Gradient */}
                        <AnimatePresence>
                            {(hoveredIndex === index || activeCategory === category.id) && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"
                                />
                            )}
                        </AnimatePresence>

                        {/* Active Indicator */}
                        {activeCategory === category.id && (
                            <motion.div
                                layoutId="activeCategory"
                                className="absolute inset-0 border-2 border-primary-500 rounded-3xl"
                                transition={{ duration: 0.3 }}
                            />
                        )}

                        {/* Content */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
                            {/* Icon - Always visible */}
                            <div className={`relative ${hoveredIndex === index ? 'w-16 h-16 mb-4' : 'w-10 h-10'} transition-all duration-300`}>
                                <Image
                                    src={category.icon}
                                    alt={category.name}
                                    fill
                                    className="object-contain drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]"
                                />
                            </div>

                            {/* Name - Shows on expanded */}
                            <AnimatePresence>
                                {hoveredIndex === index && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 10 }}
                                        transition={{ duration: 0.2 }}
                                        className="text-center"
                                    >
                                        <h3 className="text-white font-bold text-lg mb-1 drop-shadow-lg">
                                            {category.name}
                                        </h3>
                                        <p className="text-white/70 text-xs">
                                            Click to select
                                        </p>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Vertical Text for collapsed state */}
                            <AnimatePresence>
                                {hoveredIndex !== index && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="absolute bottom-4 left-1/2 -translate-x-1/2"
                                        style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
                                    >
                                        <span className="text-white font-semibold text-sm drop-shadow-lg whitespace-nowrap">
                                            {category.name}
                                        </span>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Shine effect */}
                        <div className="absolute inset-0 bg-gradient-to-br from-white/0 via-white/10 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                    </motion.div>
                ))}
            </div>
        </motion.div>
    );
}

'use client';

import { User, Wine, Home, Users, Briefcase, Ticket } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

const categories = [
    {
        id: 'single',
        title: 'Single Dine',
        desc: 'Self-care and solo vibes.',
        icon: User,
        gradient: 'linear-gradient(135deg, #0ea5e9, #22d3ee)', // Blue/Cyan
        strokeColor: '#0ea5e9',
        colSpan: 'col-span-2 md:col-span-2', // Wide on both
        href: '/explore?category=single',
        image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=800&q=80',
    },
    {
        id: 'couple_dine',
        title: 'Couple Dine',
        desc: 'Romantic spots for two.',
        icon: Wine,
        gradient: 'linear-gradient(135deg, #ec4899, #f43f5e)', // Pink/Red
        strokeColor: '#ec4899',
        colSpan: 'col-span-1 md:col-span-1', // Small on both
        href: '/explore?category=couple_dine',
        image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80',
    },
    {
        id: 'family',
        title: 'Family',
        desc: 'Kid-friendly and cozy.',
        icon: Home,
        gradient: 'linear-gradient(135deg, #f97316, #eab308)', // Orange/Yellow
        strokeColor: '#f97316',
        colSpan: 'col-span-1 md:col-span-1', // Small on both
        href: '/explore?category=family',
        image: 'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=800&q=80',
    },
    {
        id: 'group_gathering',
        title: 'Group Gathering',
        desc: 'Perfect for friends.',
        icon: Users,
        gradient: 'linear-gradient(135deg, #3b82f6, #6366f1)', // Blue/Indigo
        strokeColor: '#3b82f6',
        colSpan: 'col-span-2 md:col-span-2', // Wide
        href: '/explore?category=group_gathering',
        image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80',
    },
    {
        id: 'corporate_event',
        title: 'Corporate Event & Parties',
        desc: 'Professional yet celebratory.',
        icon: Briefcase,
        gradient: 'linear-gradient(135deg, #a855f7, #d946ef)', // Purple/Fuchsia
        strokeColor: '#a855f7',
        colSpan: 'col-span-2 md:col-span-2 lg:col-span-1', // Adjust: Wide Mobile, Single Desktop? Let's keep 2 for now to match flow
        href: '/explore?category=corporate_event',
        image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80',
    },
    {
        id: 'live_fest_movies',
        title: 'Live Fest & Movies',
        desc: 'Dine near the action.',
        icon: Ticket,
        gradient: 'linear-gradient(135deg, #22c55e, #ef4444)', // Green/Red
        strokeColor: '#22c55e',
        colSpan: 'col-span-2 md:col-span-4 lg:col-span-3', // Very wide on desktop?
        href: '/explore/events', // Redirects to Events page like Navbar
        image: 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=800&q=80',
    },
];

// Re-adjusting layout for Desktop 4-col grid
// Row 1 (4 cols): Single(2) + Couple(1) + Family(1)
// Row 2 (4 cols): Group(2) + Corp(2)
// Row 3 (4 cols): Live(4) OR Live(2) + specific spacing?
// Let's refine the colSpans in mapping logic for perfection

export default function HeroCategories() {
    return (
        <div className="w-full px-4 md:px-8 py-8 md:py-16 max-w-sm md:max-w-7xl mx-auto z-10 relative">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                {categories.map((cat, index) => {
                    // Desktop Layout override logic
                    // Row 1: Single (2) + Couple (2)
                    // Row 2: Family (1) + Group (3)
                    // Row 3: Live (3) + Corporate (1) (Swapped order using flex/grid order)

                    let desktopColSpan = "md:col-span-2";
                    let desktopOrder = ""; // Default order

                    if (cat.id === 'single') desktopColSpan = "md:col-span-2";
                    if (cat.id === 'couple_dine') desktopColSpan = "md:col-span-2";

                    if (cat.id === 'family') desktopColSpan = "md:col-span-1";
                    if (cat.id === 'group_gathering') desktopColSpan = "md:col-span-3";

                    if (cat.id === 'live_fest_movies') {
                        desktopColSpan = "md:col-span-3";
                    }
                    if (cat.id === 'corporate_event') {
                        desktopColSpan = "md:col-span-1";
                        desktopOrder = "md:order-last"; // Force to end of grid on Desktop
                    }

                    return (
                        <motion.div
                            key={cat.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1, duration: 0.5 }}
                            className={`relative group rounded-xl overflow-hidden ${cat.colSpan} ${desktopColSpan} ${desktopOrder} h-[160px] md:h-[240px]`}
                        >
                            {/* Neon Border Container */}
                            <div
                                className="absolute inset-0 rounded-xl p-[2px] opacity-100 transition-all duration-500 group-hover:p-[3px] group-hover:shadow-[0_0_20px_var(--tw-shadow-color)]"
                                style={{ background: cat.gradient, '--tw-shadow-color': cat.strokeColor } as React.CSSProperties}
                            >
                                <div className="w-full h-full bg-[#0F172A] rounded-[10px] relative overflow-hidden">
                                    {/* Background Image with Overlay */}
                                    <div
                                        className="absolute inset-0 z-0 opacity-40 group-hover:opacity-60 transition-transform duration-700 group-hover:scale-110"
                                        style={{
                                            backgroundImage: `url(${cat.image})`,
                                            backgroundSize: 'cover',
                                            backgroundPosition: 'center',
                                        }}
                                    />
                                    {/* Dark Gradient Overlay for Text Readability */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/70 to-transparent z-0" />
                                </div>
                            </div>

                            {/* Content */}
                            <Link href={cat.href} className="relative block w-full h-full p-4 md:p-6 z-10">
                                {/* Glow Effect Top Right */}
                                <div
                                    className="absolute -right-4 -top-4 w-20 h-20 md:w-32 md:h-32 blur-[40px] opacity-40 rounded-full pointer-events-none transition-opacity group-hover:opacity-60"
                                    style={{ background: cat.strokeColor }}
                                />

                                <div className="flex flex-col h-full justify-between gap-3">
                                    {/* Icon Box */}
                                    <div className="relative w-fit p-2 rounded-lg bg-white/5 backdrop-blur-sm border border-white/10 group-hover:border-white/30 transition-colors shadow-lg">
                                        <cat.icon
                                            size={24}
                                            className="w-6 h-6 md:w-8 md:h-8"
                                            style={{
                                                color: cat.strokeColor,
                                                filter: `drop-shadow(0 0 5px ${cat.strokeColor})`
                                            }}
                                        />
                                    </div>

                                    {/* Text Container */}
                                    <div>
                                        <h3 className="text-white font-bold text-lg md:text-2xl leading-tight mb-1" style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}>
                                            {cat.title}
                                        </h3>
                                        <p className="text-gray-400 text-xs md:text-sm font-light leading-snug max-w-[90%] md:max-w-[70%]">
                                            {cat.desc}
                                        </p>
                                    </div>
                                </div>
                            </Link>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}

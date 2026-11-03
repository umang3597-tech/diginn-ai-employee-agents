'use client';

import EventCard from './EventCard';
import { motion } from 'framer-motion';

interface EventGridProps {
    events: any[];
    loading: boolean;
    error: string | null;
}

export default function EventGrid({ events, loading, error }: EventGridProps) {
    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="bg-white/5 border border-white/10 rounded-2xl aspect-[2/3] animate-pulse" />
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center">
                <p className="text-red-400 mb-2">{error}</p>
                <p className="text-gray-400 text-sm">Please try modifying your filters or refreshing the page.</p>
            </div>
        );
    }

    if (!events || events.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="text-6xl mb-4">🎭</div>
                <h3 className="text-xl font-bold text-white mb-2">No events found</h3>
                <p className="text-gray-400">Try adjusting your search or filters to find what you&apos;re looking for.</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {events.map((event, index) => (
                <motion.div
                    key={event._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                >
                    <EventCard event={event} />
                </motion.div>
            ))}
        </div>
    );
}

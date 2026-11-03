'use client';

import { format } from 'date-fns';
import { FaMapMarkerAlt, FaCalendarAlt, FaClock } from 'react-icons/fa';
import BookingButton from './BookingButton';
import Link from 'next/link';
import { EVENT_SOURCES } from '@/constants/sources';

interface EventProps {
    _id: string;
    title: string;
    poster?: string;
    startDate: string; // ISO string
    startTime?: string;
    venue?: {
        name: string;
        city: string;
    };
    source?: string;
    category?: string;
    tickets?: {
        priceMin: number;
        available: number;
        currency?: string;
    };
}

import { useLanguage } from '@/context/LanguageContext';

export default function EventCard({ event }: { event: EventProps }) {
    const { t } = useLanguage();
    const formattedDate = event.startDate ? format(new Date(event.startDate), 'EEE, d MMM yyyy') : 'TBA';

    // Determine source badge color
    const getSourceStyle = (sourceName: string = '') => {
        // Try to find a matching source in constants
        const sourceKey = Object.keys(EVENT_SOURCES).find(key =>
            EVENT_SOURCES[key as keyof typeof EVENT_SOURCES].id === sourceName ||
            EVENT_SOURCES[key as keyof typeof EVENT_SOURCES].name === sourceName ||
            sourceName.toUpperCase().includes(key)
        );

        if (sourceKey) {
            return EVENT_SOURCES[sourceKey as keyof typeof EVENT_SOURCES].color;
        }

        // Default fallback
        return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
    };

    return (
        <div className="group relative bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-2xl overflow-hidden hover:border-primary-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary-500/10 flex flex-col h-full">
            {/* Image Container */}
            <div className="relative aspect-[2/3] overflow-hidden">
                <img
                    src={event.poster || 'https://via.placeholder.com/400x600?text=No+Image'}
                    alt={event.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />

                {/* Source Badge */}
                {event.source && (
                    <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md border ${getSourceStyle(event.source)}`}>
                        {event.source}
                    </div>
                )}

                {/* Category Badge */}
                {event.category && (
                    <div className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold bg-black/60 text-white backdrop-blur-md border border-white/10">
                        {t(`categories.${event.category.toLowerCase()}`) !== `categories.${event.category.toLowerCase()}` ? t(`categories.${event.category.toLowerCase()}`) : event.category}
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="p-4 flex flex-col flex-grow">
                <Link href={`/explore/events/${event._id}`} className="block">
                    <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2 line-clamp-2 group-hover:text-primary-400 transition-colors">
                        {event.title}
                    </h3>
                </Link>

                <div className="space-y-2 mb-4 text-sm text-[var(--text-secondary)]">
                    <div className="flex items-center gap-2">
                        <FaCalendarAlt className="text-primary-500" />
                        <span>{formattedDate} {event.startTime && `• ${event.startTime}`}</span>
                    </div>
                    {event.venue && (
                        <div className="flex items-center gap-2">
                            <FaMapMarkerAlt className="text-primary-500" />
                            <span className="truncate">{event.venue.name}, {event.venue.city}</span>
                        </div>
                    )}
                </div>

                <div className="mt-auto pt-4 border-t border-white/10 flex items-center justify-between">
                    <div>
                        <span className="text-xs text-gray-400 block">{t('filters.from')}</span>
                        <span className="text-lg font-bold text-white">
                            {event.tickets?.priceMin !== undefined
                                ? `€${event.tickets.priceMin.toFixed(2)}`
                                : 'Free'}
                        </span>
                    </div>
                    <BookingButton
                        eventId={event._id}
                        available={event.tickets ? event.tickets.available > 0 : true}
                        className="text-sm px-4 py-1.5"
                    />
                </div>
            </div>
        </div>
    );
}

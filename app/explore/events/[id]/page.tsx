'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { eventAPI } from '@/services/eventAPI';
import BookingButton from '@/components/events/BookingButton';
import { FaArrowLeft, FaCalendarAlt, FaMapMarkerAlt, FaClock, FaInfoCircle, FaLanguage } from 'react-icons/fa';
import { format } from 'date-fns';

export default function EventDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const [event, setEvent] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchEvent = async () => {
            if (!id) return;
            setLoading(true);
            try {
                const data = await eventAPI.getEventById(id as string);
                setEvent(data);
            } catch (err) {
                console.error(err);
                setError('Failed to load event details.');
            } finally {
                setLoading(false);
            }
        };

        fetchEvent();
    }, [id]);

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
            <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    if (error || !event) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--background)] text-center px-4">
            <h2 className="text-2xl font-bold text-white mb-4">Event not found</h2>
            <button onClick={() => router.back()} className="text-primary-400 hover:text-white underline">
                Go back
            </button>
        </div>
    );

    const formattedDate = event.startDate ? format(new Date(event.startDate), 'EEEE, d MMMM yyyy') : 'Date TBA';

    return (
        <div className="min-h-screen bg-[var(--background)] pt-24 pb-12 px-4 md:px-8">
            <div className="max-w-5xl mx-auto">
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-white mb-8 transition-colors group"
                >
                    <FaArrowLeft className="group-hover:-translate-x-1 transition-transform" />
                    Back to Events
                </button>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
                    {/* Poster Column */}
                    <div className="md:col-span-1">
                        <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/10 sticky top-24">
                            <img
                                src={event.poster || 'https://via.placeholder.com/400x600?text=No+Image'}
                                alt={event.title}
                                className="w-full h-auto object-cover"
                            />
                        </div>
                    </div>

                    {/* Details Column */}
                    <div className="md:col-span-2 space-y-8">
                        <div>
                            <div className="flex flex-wrap gap-2 mb-4">
                                {event.category && (
                                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-primary-500/20 text-primary-300 border border-primary-500/30">
                                        {event.category}
                                    </span>
                                )}
                                {event.source && (
                                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-gray-300 border border-white/10">
                                        via {event.source}
                                    </span>
                                )}
                            </div>

                            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">{event.title}</h1>

                            <div className="flex flex-col gap-3 text-[var(--text-secondary)]">
                                <div className="flex items-center gap-3">
                                    <FaCalendarAlt className="text-primary-500 text-xl" />
                                    <span className="text-lg">{formattedDate}</span>
                                </div>
                                {event.startTime && (
                                    <div className="flex items-center gap-3">
                                        <FaClock className="text-primary-500 text-xl" />
                                        <span className="text-lg">{event.startTime}</span>
                                    </div>
                                )}
                                {event.venue && (
                                    <div className="flex items-center gap-3">
                                        <FaMapMarkerAlt className="text-primary-500 text-xl" />
                                        <span className="text-lg">{event.venue.name}, {event.venue.city}</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Booking Section */}
                        <div className="bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-2xl p-6 md:p-8 backdrop-blur-xl">
                            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                                <div>
                                    <p className="text-sm text-gray-400 mb-1">Ticket Price</p>
                                    <div className="text-3xl font-bold text-white">
                                        {event.tickets?.priceMin !== undefined
                                            ? `€${event.tickets.priceMin.toFixed(2)}`
                                            : 'Free'}
                                    </div>
                                    {event.tickets?.available !== undefined && (
                                        <div className="text-sm text-green-400 mt-1 flex items-center gap-1">
                                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                            {event.tickets.available} tickets available
                                        </div>
                                    )}
                                </div>
                                <div className="w-full md:w-auto">
                                    <BookingButton
                                        eventId={event._id}
                                        available={event.tickets ? event.tickets.available > 0 : true}
                                        className="w-full md:w-auto text-lg py-3 px-8"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                                <FaInfoCircle className="text-gray-400 text-lg" /> About Event
                            </h3>
                            <div className="prose prose-invert max-w-none text-[var(--text-secondary)] leading-relaxed">
                                {event.description || 'No description available.'}
                            </div>
                        </div>

                        {/* Additional Info */}
                        <div className="grid grid-cols-2 gap-4">
                            {event.language && (
                                <div className="bg-white/5 rounded-lg p-4">
                                    <div className="flex items-center gap-2 text-gray-400 mb-1">
                                        <FaLanguage /> Language
                                    </div>
                                    <div className="text-white font-medium">{event.language}</div>
                                </div>
                            )}
                            {/* Add more details here like subtitles, duration etc if available */}
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}

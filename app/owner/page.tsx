'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';

type Experience = {
    id: string;
    name: string;
    category: string;
    active: boolean;
};

type Booking = {
    id: string;
    experienceName: string;
    category: string;
    customerName: string;
    customerEmail: string;
    date: string;
    time: string;
    partySize: number;
    total: number;
    currency: string;
    status: string;
};

export default function OwnerDashboard() {
    const [experiences, setExperiences] = useState<Experience[]>([]);
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function loadDashboard() {
            try {
                const [experienceResponse, bookingResponse] = await Promise.all([
                    fetch('/api/experiences'),
                    fetch('/api/bookings'),
                ]);

                if (!experienceResponse.ok || !bookingResponse.ok) {
                    throw new Error('Unable to load dashboard information.');
                }

                const experienceData = await experienceResponse.json();
                const bookingData = await bookingResponse.json();

                setExperiences(experienceData.experiences || []);
                setBookings(bookingData.bookings || []);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Something went wrong.');
            } finally {
                setLoading(false);
            }
        }

        loadDashboard();
    }, []);

    const pendingBookings = bookings.filter(
        booking => booking.status === 'Pending'
    );

    const confirmedBookings = bookings.filter(
        booking => booking.status === 'Confirmed'
    );

    const confirmedValue = confirmedBookings.reduce(
        (sum, booking) => sum + Number(booking.total || 0),
        0
    );

    const stats = [
        {
            label: 'Listed Experiences',
            value: experiences.length,
            icon: '🎯',
            detail: `${experiences.filter(item => item.active).length} active listings`,
        },
        {
            label: 'Total Bookings',
            value: bookings.length,
            icon: '🎟️',
            detail: 'All booking records',
        },
        {
            label: 'Pending Bookings',
            value: pendingBookings.length,
            icon: '⏳',
            detail: 'Awaiting provider action',
        },
        {
            label: 'Confirmed Booking Value',
            value: `€${confirmedValue.toFixed(2)}`,
            icon: '💶',
            detail: 'Value of confirmed bookings',
        },
    ];

    const recentBookings = [...bookings]
        .sort((a, b) =>
            new Date(b.createdAt || b.date).getTime() -
            new Date(a.createdAt || a.date).getTime()
        )
        .slice(0, 5);

    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-3xl font-bold text-white mb-2">
                    Provider Dashboard
                </h1>
                <p className="text-gray-400">
                    Monitor your experiences, bookings and business activity across Diginn.
                </p>
            </header>

            {error && (
                <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                {stats.map((stat, index) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="glass-panel p-6 rounded-2xl"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-11 h-11 rounded-full bg-dark-surface flex items-center justify-center text-2xl">
                                {stat.icon}
                            </div>
                            <span className="text-xs text-gray-500">
                                Live data
                            </span>
                        </div>

                        <h3 className="text-gray-400 text-sm font-medium mb-1">
                            {stat.label}
                        </h3>

                        <p className="text-2xl font-bold text-white">
                            {loading ? '...' : stat.value}
                        </p>

                        <p className="text-gray-500 text-xs mt-2">
                            {stat.detail}
                        </p>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 glass-panel p-6 rounded-2xl">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h2 className="text-lg font-bold text-white">
                                Recent Bookings
                            </h2>
                            <p className="text-gray-500 text-sm mt-1">
                                Latest customer reservations across your experiences
                            </p>
                        </div>

                        <Link
                            href="/owner/orders"
                            className="text-primary-400 text-sm hover:text-primary-300"
                        >
                            View All →
                        </Link>
                    </div>

                    {loading ? (
                        <p className="text-gray-400 py-8 text-center">
                            Loading bookings...
                        </p>
                    ) : recentBookings.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="text-4xl mb-3">🎟️</div>
                            <p className="text-white font-medium">
                                No bookings yet
                            </p>
                            <p className="text-gray-500 text-sm mt-2">
                                Customer bookings will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {recentBookings.map(booking => (
                                <div
                                    key={booking.id}
                                    className="p-4 rounded-xl bg-dark-surface/50 border border-dark-border"
                                >
                                    <div className="flex flex-wrap justify-between gap-3 mb-2">
                                        <div>
                                            <p className="text-white font-medium">
                                                {booking.experienceName}
                                            </p>
                                            <p className="text-gray-500 text-xs mt-1">
                                                {booking.category} · {booking.customerName}
                                            </p>
                                        </div>

                                        <span className={`text-xs px-3 py-1 rounded-full h-fit ${
                                            booking.status === 'Confirmed'
                                                ? 'bg-green-500/20 text-green-400'
                                                : booking.status === 'Cancelled'
                                                ? 'bg-red-500/20 text-red-400'
                                                : booking.status === 'Completed'
                                                ? 'bg-blue-500/20 text-blue-400'
                                                : 'bg-orange-500/20 text-orange-400'
                                        }`}>
                                            {booking.status}
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap justify-between gap-2 text-sm">
                                        <span className="text-gray-400">
                                            {booking.date} · {booking.time} · {booking.partySize} people
                                        </span>
                                        <span className="text-white font-medium">
                                            {booking.currency || 'EUR'} {Number(booking.total).toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="glass-panel p-6 rounded-2xl">
                    <h2 className="text-lg font-bold text-white mb-2">
                        Experience Management
                    </h2>
                    <p className="text-gray-500 text-sm mb-6">
                        Manage the activities and services customers discover on Diginn.
                    </p>

                    <div className="space-y-4">
                        <div className="flex justify-between items-center p-4 rounded-xl bg-dark-surface/50">
                            <span className="text-gray-400 text-sm">
                                Active listings
                            </span>
                            <span className="text-white font-bold">
                                {loading ? '...' : experiences.filter(item => item.active).length}
                            </span>
                        </div>

                        <div className="flex justify-between items-center p-4 rounded-xl bg-dark-surface/50">
                            <span className="text-gray-400 text-sm">
                                Inactive listings
                            </span>
                            <span className="text-white font-bold">
                                {loading ? '...' : experiences.filter(item => !item.active).length}
                            </span>
                        </div>

                        <Link
                            href="/owner/menu"
                            className="block text-center w-full py-3 px-4 rounded-xl bg-primary-500 text-white font-medium hover:bg-primary-600 transition-colors"
                        >
                            Manage Experiences
                        </Link>

                        <Link
                            href="/owner/orders"
                            className="block text-center w-full py-3 px-4 rounded-xl border border-dark-border text-gray-300 hover:bg-white/5 transition-colors"
                        >
                            Manage Bookings
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

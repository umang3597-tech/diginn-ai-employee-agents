'use client';

import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';

type BookingStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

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
    status: BookingStatus;
    notes: string;
    createdAt: string;
    updatedAt: string;
};

const COLUMNS: {
    id: BookingStatus;
    title: string;
    color: string;
}[] = [
    { id: 'Pending', title: 'Pending', color: 'bg-blue-500' },
    { id: 'Confirmed', title: 'Confirmed', color: 'bg-orange-500' },
    { id: 'Completed', title: 'Completed', color: 'bg-green-500' },
    { id: 'Cancelled', title: 'Cancelled', color: 'bg-gray-500' },
];

function formatDate(date: string) {
    if (!date) return 'Date not specified';

    return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

export default function OrdersPage() {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [error, setError] = useState('');

    const loadBookings = useCallback(async () => {
        try {
            setError('');

            const response = await fetch('/api/bookings', {
                cache: 'no-store',
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Could not load bookings.');
            }

            setBookings(data.bookings || []);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : 'Could not load bookings.'
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadBookings();
    }, [loadBookings]);

    const updateBookingStatus = async (
        bookingId: string,
        newStatus: BookingStatus
    ) => {
        try {
            setUpdatingId(bookingId);
            setError('');

            const response = await fetch('/api/bookings', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'update-status',
                    id: bookingId,
                    status: newStatus,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Could not update booking.');
            }

            setBookings((current) =>
                current.map((booking) =>
                    booking.id === bookingId ? data.booking : booking
                )
            );
        } catch (err) {
            setError(
                err instanceof Error ? err.message : 'Could not update booking.'
            );
        } finally {
            setUpdatingId(null);
        }
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] flex flex-col">
            <header className="mb-8 flex flex-wrap justify-between items-start gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">
                        Bookings & Reservations
                    </h1>
                    <p className="text-gray-400">
                        Manage customer bookings across all Diginn experience categories.
                    </p>
                    <p className="text-gray-500 text-sm mt-2">
                        {bookings.length} total booking{bookings.length !== 1 ? 's' : ''}
                    </p>
                </div>

                <button
                    onClick={loadBookings}
                    disabled={loading}
                    className="px-4 py-2 rounded-lg border border-dark-border text-gray-300 hover:text-white hover:border-primary-500 transition-colors disabled:opacity-50"
                >
                    {loading ? 'Loading...' : 'Refresh bookings'}
                </button>
            </header>

            {error && (
                <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="glass-panel rounded-2xl p-8 text-center text-gray-400">
                    Loading bookings...
                </div>
            ) : (
                <div className="flex-grow grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 pb-6">
                    {COLUMNS.map((column) => {
                        const columnBookings = bookings.filter(
                            (booking) => booking.status === column.id
                        );

                        return (
                            <div key={column.id} className="flex flex-col min-h-[300px]">
                                <div className="flex items-center gap-2 mb-4">
                                    <div className={`w-3 h-3 rounded-full ${column.color}`} />
                                    <h3 className="text-white font-bold">
                                        {column.title}
                                    </h3>
                                    <span className="text-gray-500 text-sm ml-auto">
                                        {columnBookings.length}
                                    </span>
                                </div>

                                <div className="flex-grow glass-panel rounded-2xl p-4 space-y-4">
                                    {columnBookings.length === 0 ? (
                                        <p className="text-gray-500 text-sm text-center py-8">
                                            No {column.title.toLowerCase()} bookings
                                        </p>
                                    ) : (
                                        columnBookings.map((booking) => (
                                            <motion.div
                                                layout
                                                key={booking.id}
                                                className="bg-dark-bg p-4 rounded-xl border border-dark-border hover:border-primary-500/50 transition-colors"
                                            >
                                                <div className="flex justify-between items-start gap-2 mb-3">
                                                    <span className="text-gray-400 text-xs">
                                                        #{booking.id.slice(0, 8)}
                                                    </span>
                                                    <span className="text-xs text-primary-400 bg-primary-500/10 px-2 py-1 rounded-full">
                                                        {booking.category}
                                                    </span>
                                                </div>

                                                <h4 className="text-white font-bold mb-2">
                                                    {booking.experienceName}
                                                </h4>

                                                <div className="space-y-2 text-sm text-gray-400">
                                                    <p>
                                                        <span className="text-gray-500">Customer: </span>
                                                        {booking.customerName}
                                                    </p>
                                                    <p className="break-all">
                                                        <span className="text-gray-500">Email: </span>
                                                        {booking.customerEmail}
                                                    </p>
                                                    <p>
                                                        <span className="text-gray-500">Date: </span>
                                                        {formatDate(booking.date)}
                                                    </p>
                                                    <p>
                                                        <span className="text-gray-500">Time: </span>
                                                        {booking.time}
                                                    </p>
                                                    <p>
                                                        <span className="text-gray-500">Guests: </span>
                                                        {booking.partySize}
                                                    </p>
                                                </div>

                                                {booking.notes && (
                                                    <div className="mt-3 p-2 rounded-lg bg-white/5 text-xs text-gray-400">
                                                        {booking.notes}
                                                    </div>
                                                )}

                                                <div className="flex justify-between items-center gap-2 pt-3 mt-3 border-t border-dark-border">
                                                    <span className="text-white font-bold">
                                                        {booking.currency} {booking.total.toFixed(2)}
                                                    </span>

                                                    {updatingId === booking.id && (
                                                        <span className="text-xs text-gray-400">
                                                            Saving...
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="flex flex-wrap gap-2 mt-3">
                                                    {booking.status === 'Pending' && (
                                                        <button
                                                            disabled={updatingId === booking.id}
                                                            onClick={() =>
                                                                updateBookingStatus(booking.id, 'Confirmed')
                                                            }
                                                            className="text-xs bg-primary-500/20 text-primary-400 px-3 py-2 rounded-lg hover:bg-primary-500 hover:text-white disabled:opacity-50"
                                                        >
                                                            Confirm booking
                                                        </button>
                                                    )}

                                                    {booking.status === 'Confirmed' && (
                                                        <button
                                                            disabled={updatingId === booking.id}
                                                            onClick={() =>
                                                                updateBookingStatus(booking.id, 'Completed')
                                                            }
                                                            className="text-xs bg-green-500/20 text-green-400 px-3 py-2 rounded-lg hover:bg-green-500 hover:text-white disabled:opacity-50"
                                                        >
                                                            Mark completed
                                                        </button>
                                                    )}

                                                    {(booking.status === 'Pending' ||
                                                        booking.status === 'Confirmed') && (
                                                        <button
                                                            disabled={updatingId === booking.id}
                                                            onClick={() =>
                                                                updateBookingStatus(booking.id, 'Cancelled')
                                                            }
                                                            className="text-xs bg-red-500/10 text-red-400 px-3 py-2 rounded-lg hover:bg-red-500/20 disabled:opacity-50"
                                                        >
                                                            Cancel
                                                        </button>
                                                    )}
                                                </div>
                                            </motion.div>
                                        ))
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

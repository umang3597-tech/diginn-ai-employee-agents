'use client';

import { useState } from 'react';
import { bookingAPI } from '@/services/bookingAPI';
import { FaTicketAlt } from 'react-icons/fa';

interface BookingButtonProps {
    eventId: string;
    available?: boolean;
    className?: string;
}

export default function BookingButton({ eventId, available = true, className = '' }: BookingButtonProps) {
    const [loading, setLoading] = useState(false);

    const handleBooking = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!available) return;

        setLoading(true);
        try {
            const result = await bookingAPI.redirectToBooking(eventId);
            if (result.bookingUrl) {
                window.open(result.bookingUrl, '_blank', 'noopener,noreferrer');
            } else {
                alert('Booking URL not found');
            }
        } catch (error) {
            console.error('Booking redirect failed', error);
            alert('Unable to proceed to booking. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (!available) {
        return (
            <button
                disabled
                className={`flex items-center justify-center gap-2 px-6 py-2 rounded-full bg-gray-500/20 text-gray-400 cursor-not-allowed ${className}`}
            >
                Sold Out
            </button>
        );
    }

    return (
        <button
            onClick={handleBooking}
            disabled={loading}
            className={`flex items-center justify-center gap-2 px-6 py-2 rounded-full bg-primary-500 hover:bg-primary-600 text-white font-medium transition-all transform hover:scale-105 disabled:opacity-70 disabled:hover:scale-100 ${className}`}
        >
            {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
                <>
                    <FaTicketAlt />
                    <span>Book Now</span>
                </>
            )}
        </button>
    );
}

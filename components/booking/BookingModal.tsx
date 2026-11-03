'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function BookingModal({ isOpen, onClose, restaurantName }: any) {
    const [step, setStep] = useState(1);
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [guests, setGuests] = useState(2);

    const handleSubmit = (e: any) => {
        e.preventDefault();
        // Handle booking submission logic here
        alert(`Booking confirmed for ${guests} guests at ${restaurantName} on ${date} at ${time}`);
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
                    >
                        <div className="bg-dark-surface border border-dark-border rounded-3xl p-8 w-full max-w-md pointer-events-auto shadow-2xl">
                            <h2 className="text-2xl font-bold text-white mb-6">Book a Table</h2>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Date</label>
                                    <input
                                        type="date"
                                        required
                                        className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-3 text-white focus:border-primary-500 focus:outline-none"
                                        onChange={(e) => setDate(e.target.value)}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-2">Time</label>
                                        <select
                                            required
                                            className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-3 text-white focus:border-primary-500 focus:outline-none"
                                            onChange={(e) => setTime(e.target.value)}
                                        >
                                            <option value="">Select</option>
                                            <option value="18:00">6:00 PM</option>
                                            <option value="19:00">7:00 PM</option>
                                            <option value="20:00">8:00 PM</option>
                                            <option value="21:00">9:00 PM</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-2">Guests</label>
                                        <div className="flex items-center bg-dark-bg border border-dark-border rounded-xl px-2">
                                            <button
                                                type="button"
                                                onClick={() => setGuests(Math.max(1, guests - 1))}
                                                className="p-2 text-gray-400 hover:text-white"
                                            >
                                                -
                                            </button>
                                            <span className="flex-1 text-center text-white font-medium">{guests}</span>
                                            <button
                                                type="button"
                                                onClick={() => setGuests(Math.min(10, guests + 1))}
                                                className="p-2 text-gray-400 hover:text-white"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="w-full glass-button py-3 rounded-xl font-bold text-lg mt-4"
                                >
                                    Confirm Booking
                                </button>
                            </form>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}

'use client';

import { useCart } from '@/context/CartContext';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState } from 'react';

export default function Checkout() {
    const { cart, updateQuantity, removeFromCart, total, clearCart } = useCart();
    const [isProcessing, setIsProcessing] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handlePayment = async (e: any) => {
        e.preventDefault();
        setIsProcessing(true);
        // Simulate payment processing
        await new Promise(resolve => setTimeout(resolve, 2000));
        setIsProcessing(false);
        setIsSuccess(true);
        clearCart();
    };

    if (isSuccess) {
        return (
            <div className="min-h-screen bg-dark-bg flex items-center justify-center px-4">
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="glass-panel p-8 rounded-3xl text-center max-w-md w-full"
                >
                    <div className="w-20 h-20 bg-primary-500/20 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">
                        🎉
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-4">Order Confirmed!</h2>
                    <p className="text-gray-400 mb-8">Your order has been placed successfully. You will receive a confirmation email shortly.</p>
                    <Link href="/explore" className="glass-button px-8 py-3 rounded-xl font-semibold inline-block">
                        Continue Exploring
                    </Link>
                </motion.div>
            </div>
        );
    }

    if (cart.length === 0) {
        return (
            <div className="min-h-screen bg-dark-bg flex flex-col items-center justify-center px-4">
                <h2 className="text-2xl font-bold text-white mb-4">Your cart is empty</h2>
                <Link href="/explore" className="text-primary-400 hover:text-primary-300">
                    Browse Restaurants
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-dark-bg py-12 px-4 md:px-8">
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Cart Items */}
                <div className="space-y-6">
                    <h2 className="text-2xl font-bold text-white">Your Order</h2>
                    <div className="glass-panel rounded-3xl overflow-hidden">
                        {cart.map((item: any) => (
                            <div key={item._id} className="p-6 border-b border-dark-border last:border-0 flex items-center justify-between">
                                <div>
                                    <h3 className="text-white font-semibold">{item.name}</h3>
                                    <p className="text-gray-400 text-sm">€{item.price}</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center bg-dark-bg rounded-lg border border-dark-border">
                                        <button
                                            onClick={() => updateQuantity(item._id, item.quantity - 1)}
                                            className="px-3 py-1 text-gray-400 hover:text-white"
                                        >
                                            -
                                        </button>
                                        <span className="text-white font-medium px-2">{item.quantity}</span>
                                        <button
                                            onClick={() => updateQuantity(item._id, item.quantity + 1)}
                                            className="px-3 py-1 text-gray-400 hover:text-white"
                                        >
                                            +
                                        </button>
                                    </div>
                                    <button
                                        onClick={() => removeFromCart(item._id)}
                                        className="text-red-400 hover:text-red-300 text-sm"
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        ))}
                        <div className="p-6 bg-dark-surface/50 flex justify-between items-center">
                            <span className="text-gray-400">Total</span>
                            <span className="text-2xl font-bold text-white">€{total}</span>
                        </div>
                    </div>
                </div>

                {/* Payment Form */}
                <div>
                    <h2 className="text-2xl font-bold text-white mb-6">Payment Details</h2>
                    <form onSubmit={handlePayment} className="glass-panel p-8 rounded-3xl space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Card Number</label>
                            <input
                                type="text"
                                placeholder="0000 0000 0000 0000"
                                required
                                className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-3 text-white focus:border-primary-500 focus:outline-none"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Expiry</label>
                                <input
                                    type="text"
                                    placeholder="MM/YY"
                                    required
                                    className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-3 text-white focus:border-primary-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">CVC</label>
                                <input
                                    type="text"
                                    placeholder="123"
                                    required
                                    className="w-full bg-dark-bg border border-dark-border rounded-xl px-4 py-3 text-white focus:border-primary-500 focus:outline-none"
                                />
                            </div>
                        </div>
                        <button
                            type="submit"
                            disabled={isProcessing}
                            className="w-full glass-button py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2"
                        >
                            {isProcessing ? (
                                <>Processing...</>
                            ) : (
                                <>Pay €{total}</>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { UtensilsCrossed, Loader2, ArrowRight } from 'lucide-react';
import api from '@/lib/api';

export default function RestaurantSignup() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        restaurantName: '',
        yourName: '',
        email: '',
        password: '',
        phone: '',
        address: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            // 1. Create User Account
            const response = await api.post('/auth/signup', {
                name: formData.yourName,
                email: formData.email,
                password: formData.password,
                role: 'restaurant' // Enforce restaurant role
            });

            // 2. Store the auth token
            if (response.data.token) {
                localStorage.setItem('authToken', response.data.token);
            }

            // Redirect to onboarding to complete profile
            router.push('/rms/onboarding');
        } catch (err: any) {
            setError(err.response?.data?.error?.message || err.response?.data?.message || 'Something went wrong. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-dark-bg flex flex-col md:flex-row font-sans text-white">
            {/* Left Side - Visual */}
            <div className="hidden md:flex md:w-1/2 bg-theme-dark relative overflow-hidden items-center justify-center p-12">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-20"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-dark-bg to-transparent"></div>

                <div className="relative z-10 max-w-lg">
                    <div className="w-16 h-16 bg-theme-green rounded-2xl flex items-center justify-center mb-8 shadow-glow-green">
                        <UtensilsCrossed size={32} className="text-dark-bg" />
                    </div>
                    <h1 className="text-5xl font-bold mb-6 leading-tight">Manage your restaurant with <span className="text-theme-green">precision</span>.</h1>
                    <p className="text-gray-400 text-lg mb-8">
                        Join thousands of restaurant owners who streamlined their operations, menus, and orders with our all-in-one platform.
                    </p>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="glass-panel p-4 rounded-xl border-white/5 bg-white/5 backdrop-blur-sm">
                            <h3 className="font-bold text-2xl text-theme-green mb-1">45%</h3>
                            <p className="text-sm text-gray-400">Increase in efficiency</p>
                        </div>
                        <div className="glass-panel p-4 rounded-xl border-white/5 bg-white/5 backdrop-blur-sm">
                            <h3 className="font-bold text-2xl text-theme-green mb-1">10k+</h3>
                            <p className="text-sm text-gray-400">Daily orders processed</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="flex-1 flex items-center justify-center p-6 md:p-12 relative">
                <div className="w-full max-w-md">
                    <div className="md:hidden flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 bg-theme-green rounded-xl flex items-center justify-center">
                            <UtensilsCrossed size={20} className="text-dark-bg" />
                        </div>
                        <span className="font-bold text-xl">Diginn RMS</span>
                    </div>

                    <h2 className="text-3xl font-bold mb-2">Get Started</h2>
                    <p className="text-gray-400 mb-8">Create your restaurant account</p>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl mb-6 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} method="post" action="" className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-300">Your Name</label>
                                <input
                                    type="text"
                                    name="yourName"
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-theme-green focus:ring-1 focus:ring-theme-green transition-all"
                                    placeholder="John Doe"
                                    value={formData.yourName}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-300">Restaurant Name</label>
                                <input
                                    type="text"
                                    name="restaurantName"
                                    required
                                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-theme-green focus:ring-1 focus:ring-theme-green transition-all"
                                    placeholder="Bistro X"
                                    value={formData.restaurantName}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300">Email Address</label>
                            <input
                                type="email"
                                name="email"
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-theme-green focus:ring-1 focus:ring-theme-green transition-all"
                                placeholder="owner@restaurant.com"
                                value={formData.email}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300">Password</label>
                            <input
                                type="password"
                                name="password"
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-theme-green focus:ring-1 focus:ring-theme-green transition-all"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={handleChange}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-theme-green text-dark-bg font-bold py-3 rounded-xl hover:bg-green-400 transition-all flex items-center justify-center gap-2 mt-4"
                        >
                            {isLoading ? (
                                <Loader2 size={20} className="animate-spin" />
                            ) : (
                                <>
                                    Create Account <ArrowRight size={20} />
                                </>
                            )}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-gray-400 text-sm">
                        Already have an account?{' '}
                        <Link href="/rms/login" className="text-theme-green hover:underline">
                            Log in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

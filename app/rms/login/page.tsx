'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { UtensilsCrossed, Loader2, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useGoogleLogin } from '@react-oauth/google';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

function LoginContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const message = searchParams?.get('message');
    const { login } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const handleGoogleLogin = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            setIsLoading(true);
            setError('');
            try {
                // Send access_token to backend
                const response = await api.post('/auth/google', {
                    token: tokenResponse.access_token
                });

                // Store user info in AuthContext
                login(response.data);

                // Store the auth token for backwards compatibility
                if (response.data.token) {
                    localStorage.setItem('authToken', response.data.token);
                }

                const { restaurantId } = response.data;
                if (restaurantId) {
                    localStorage.setItem('restaurantId', restaurantId);
                    router.push('/rms');
                } else {
                    router.push('/rms/onboarding');
                }
            } catch (err: any) {
                console.error("Google Login Error:", err);
                setError(err.response?.data?.error?.message || err.response?.data?.message || 'Google Login failed.');
            } finally {
                setIsLoading(false);
            }
        },
        onError: () => setError('Google Login Failed'),
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            const response = await api.post('/auth/login', {
                email: formData.email,
                password: formData.password,
            });

            // Handling the Forced Password Reset flow (OTP Login)
            if (response.status === 202 && response.data.requires_password_change) {
                sessionStorage.setItem('onboardingResetToken', response.data.resetToken);
                router.push('/rms/set-password');
                return;
            }

            // Normal login flow
            login(response.data);

            if (response.data.token) {
                localStorage.setItem('authToken', response.data.token);
            }

            const { restaurantId } = response.data;
            if (restaurantId) {
                localStorage.setItem('restaurantId', restaurantId);
                router.push('/rms');
            } else {
                router.push('/rms/onboarding');
            }
        } catch (err: any) {
            setError(err.response?.data?.error?.message || err.response?.data?.message || 'Invalid credentials.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-dark-bg flex flex-col md:flex-row font-sans text-white">
            {/* Left Side - Visual */}
            <div className="hidden md:flex md:w-1/2 bg-theme-dark relative overflow-hidden items-center justify-center p-12">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1552566626-52f8b828add9?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-20"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-dark-bg to-transparent"></div>

                <div className="relative z-10 max-w-lg">
                    <div className="w-16 h-16 bg-theme-green rounded-2xl flex items-center justify-center mb-8 shadow-glow-green">
                        <UtensilsCrossed size={32} className="text-dark-bg" />
                    </div>
                    <h1 className="text-5xl font-bold mb-6 leading-tight">Welcome back to <span className="text-theme-green">Command</span>.</h1>
                    <p className="text-gray-400 text-lg">
                        Monitor live orders, manage inventory, and track revenue in real-time.
                    </p>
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

                    <h2 className="text-3xl font-bold mb-2">Login</h2>
                    <p className="text-gray-400 mb-8">Access your dashboard</p>

                    {message === 'check_email_otp' && (
                        <div className="bg-theme-green/10 border border-theme-green/20 text-theme-green p-4 rounded-xl mb-6 text-sm flex items-start gap-3">
                            <CheckCircle2 size={20} className="shrink-0 mt-0.5" />
                            <div>
                                <p className="font-bold">Account created successfully!</p>
                                <p>We&apos;ve sent a temporary 6-digit code to your email. Check your inbox (and spam folder) and log in with it below.</p>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl mb-6 text-sm">
                            {error}
                        </div>
                    )}

                    <div className="space-y-4 mb-8">
                        <button
                            type="button"
                            onClick={() => handleGoogleLogin()}
                            className="w-full bg-white text-gray-900 font-bold py-3 rounded-xl hover:bg-gray-100 transition-all flex items-center justify-center gap-3"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path
                                    fill="currentColor"
                                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                />
                                <path
                                    fill="currentColor"
                                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                />
                                <path
                                    fill="currentColor"
                                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                />
                                <path
                                    fill="currentColor"
                                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                />
                            </svg>
                            Continue with Google
                        </button>

                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-white/10"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="bg-dark-bg px-2 text-gray-500">Or continue with email</span>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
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
                            <div className="flex justify-between items-center">
                                <label className="text-sm font-medium text-gray-300">Password</label>
                                <Link href="/forgot-password" className="text-xs text-theme-green hover:underline">Forgot password?</Link>
                            </div>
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
                                    Log In <ArrowRight size={20} />
                                </>
                            )}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-gray-400 text-sm">
                        Don&apos;t have an account?{' '}
                        <Link href="/rms/signup" className="text-theme-green hover:underline">
                            Create one
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function RestaurantLogin() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-dark-bg flex items-center justify-center"><Loader2 className="animate-spin text-theme-green" size={40} /></div>}>
            <LoginContent />
        </Suspense>
    );
}

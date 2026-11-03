'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { UtensilsCrossed, Loader2, ArrowRight } from 'lucide-react';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export default function SetPasswordPage() {
    const router = useRouter();
    const { login } = useAuth();
    
    const [resetToken, setResetToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        newPassword: '',
        confirmPassword: ''
    });

    useEffect(() => {
        // Only allow access if they have the temporary reset token from OTP login
        const token = sessionStorage.getItem('onboardingResetToken');
        if (!token) {
            router.replace('/rms/login');
        } else {
            setResetToken(token);
        }
    }, [router]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (formData.newPassword !== formData.confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        if (formData.newPassword.length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }

        setIsLoading(true);
        setError('');

        try {
            const response = await api.post('/auth/set-password', {
                resetToken,
                newPassword: formData.newPassword,
            });

            // The backend logs them in and returns the standard auth payload
            login(response.data);

            if (response.data.token) {
                localStorage.setItem('authToken', response.data.token);
            }

            // Clean up the temporary token
            sessionStorage.removeItem('onboardingResetToken');

            const { restaurantId } = response.data;
            if (restaurantId) {
                localStorage.setItem('restaurantId', restaurantId);
                router.push('/rms');
            } else {
                router.push('/rms/onboarding');
            }
        } catch (err: any) {
            setError(err.response?.data?.error?.message || err.response?.data?.message || 'Failed to update password.');
        } finally {
            setIsLoading(false);
        }
    };

    if (!resetToken) return null; // Prevent flash of content before redirect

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
                    <h1 className="text-5xl font-bold mb-6 leading-tight">Secure your <span className="text-theme-green">Account</span>.</h1>
                    <p className="text-gray-400 text-lg">
                        Please choose a strong, permanent password to protect your restaurant data.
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

                    <h2 className="text-3xl font-bold mb-2">Set New Password</h2>
                    <p className="text-gray-400 mb-8">You must update your temporary password to continue.</p>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl mb-6 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300">New Password</label>
                            <input
                                type="password"
                                name="newPassword"
                                required
                                minLength={6}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-theme-green focus:ring-1 focus:ring-theme-green transition-all"
                                placeholder="••••••••"
                                value={formData.newPassword}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300">Confirm New Password</label>
                            <input
                                type="password"
                                name="confirmPassword"
                                required
                                minLength={6}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-theme-green focus:ring-1 focus:ring-theme-green transition-all"
                                placeholder="••••••••"
                                value={formData.confirmPassword}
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
                                    Save & Continue <ArrowRight size={20} />
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

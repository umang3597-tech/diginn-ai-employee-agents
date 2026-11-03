'use client';

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Loader2, Lock, ArrowLeft, CheckCircle, AlertTriangle } from 'lucide-react';
import { resetPassword } from '@/lib/api';

function ResetPasswordForm() {
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState<{ password?: string; confirm?: string }>({});

    // If no token in URL, show invalid link state
    if (!token) {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center"
            >
                <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <AlertTriangle className="w-8 h-8 text-red-400" />
                </div>
                <h1 className="text-2xl font-bold text-white mb-3">Invalid Reset Link</h1>
                <p className="text-gray-400 mb-8">
                    This password reset link is invalid or has already been used.
                </p>
                <Link
                    href="/forgot-password"
                    className="inline-flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white font-bold py-3 px-6 rounded-xl transition-colors"
                >
                    Request a New Link
                </Link>
            </motion.div>
        );
    }

    const validate = (): boolean => {
        const errors: { password?: string; confirm?: string } = {};

        if (password.length < 12) {
            errors.password = 'Password must be at least 12 characters';
        }
        if (password !== confirmPassword) {
            errors.confirm = 'Passwords do not match';
        }

        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setLoading(true);
        setError('');

        try {
            await resetPassword(token, password);
            setSuccess(true);

            // Auto-redirect to login after 3 seconds
            setTimeout(() => {
                window.location.href = '/login';
            }, 3000);
        } catch (err: any) {
            const status = err.response?.status;
            const message = err.response?.data?.error?.message || err.response?.data?.message || '';

            if (status === 400 && message.toLowerCase().includes('expired')) {
                setError('This reset link has expired. Please request a new one.');
            } else if (status === 400) {
                setError('Invalid or expired reset link. Please request a new one.');
            } else {
                setError('Something went wrong. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    // Success state
    if (success) {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center"
            >
                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="w-8 h-8 text-green-400" />
                </div>
                <h1 className="text-2xl font-bold text-white mb-3">Password Reset Successfully!</h1>
                <p className="text-gray-400 mb-8">
                    Your password has been updated. You&apos;ll be redirected to the login page in a few seconds.
                </p>
                <Link
                    href="/login"
                    className="inline-flex items-center gap-2 text-primary-400 hover:text-primary-300 font-medium transition-colors"
                >
                    <ArrowLeft size={16} />
                    Go to Sign In
                </Link>
            </motion.div>
        );
    }

    return (
        <>
            <div className="text-center mb-8">
                <div className="w-14 h-14 bg-primary-500/20 rounded-full flex items-center justify-center mx-auto mb-5">
                    <Lock className="w-7 h-7 text-primary-400" />
                </div>
                <h1 className="text-3xl font-bold text-white mb-2">Reset Password</h1>
                <p className="text-gray-400">
                    Enter your new password below.
                </p>
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl mb-6 text-sm">
                    {error}
                    {error.includes('request a new one') && (
                        <Link href="/forgot-password" className="block mt-2 text-primary-400 hover:text-primary-300 font-medium">
                            → Request a new reset link
                        </Link>
                    )}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label className="block text-gray-300 mb-2 text-sm font-medium">New Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value);
                            if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: undefined }));
                        }}
                        className={`w-full bg-white/5 border rounded-xl px-4 py-3 text-white focus:outline-none transition-all ${fieldErrors.password
                            ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500'
                            : 'border-white/10 focus:border-primary-500 focus:ring-1 focus:ring-primary-500'
                            }`}
                        placeholder="••••••••"
                        required
                        autoFocus
                    />
                    {fieldErrors.password && (
                        <p className="text-red-400 text-xs mt-1.5">{fieldErrors.password}</p>
                    )}
                    <p className="text-gray-500 text-xs mt-1.5">Must be at least 12 characters</p>
                </div>

                <div>
                    <label className="block text-gray-300 mb-2 text-sm font-medium">Confirm New Password</label>
                    <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => {
                            setConfirmPassword(e.target.value);
                            if (fieldErrors.confirm) setFieldErrors(prev => ({ ...prev, confirm: undefined }));
                        }}
                        className={`w-full bg-white/5 border rounded-xl px-4 py-3 text-white focus:outline-none transition-all ${fieldErrors.confirm
                            ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500'
                            : 'border-white/10 focus:border-primary-500 focus:ring-1 focus:ring-primary-500'
                            }`}
                        placeholder="••••••••"
                        required
                    />
                    {fieldErrors.confirm && (
                        <p className="text-red-400 text-xs mt-1.5">{fieldErrors.confirm}</p>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-primary-500 hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-colors shadow-lg shadow-primary-500/25 flex items-center justify-center gap-2"
                >
                    {loading ? (
                        <Loader2 size={20} className="animate-spin" />
                    ) : (
                        'Reset Password'
                    )}
                </button>
            </form>

            <div className="mt-8 text-center">
                <Link
                    href="/login"
                    className="inline-flex items-center gap-2 text-gray-400 hover:text-gray-300 text-sm transition-colors"
                >
                    <ArrowLeft size={14} />
                    Back to Sign In
                </Link>
            </div>
        </>
    );
}

export default function ResetPassword() {
    return (
        <div className="min-h-screen bg-dark-bg flex items-center justify-center px-4 relative overflow-hidden">
            {/* Background Elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary-500/20 rounded-full blur-[120px]"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary-500/20 rounded-full blur-[120px]"></div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel p-8 md:p-12 rounded-3xl w-full max-w-md relative z-10"
            >
                <Suspense fallback={
                    <div className="flex items-center justify-center py-12">
                        <Loader2 size={32} className="animate-spin text-primary-400" />
                    </div>
                }>
                    <ResetPasswordForm />
                </Suspense>
            </motion.div>
        </div>
    );
}

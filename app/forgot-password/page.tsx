'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Mail, ArrowLeft, CheckCircle, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { forgotPassword, verifyOtp, resetPassword } from '@/lib/api';

type Step = 'email' | 'otp' | 'password' | 'success';

export default function ForgotPassword() {
    const [step, setStep] = useState<Step>('email');
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [resetToken, setResetToken] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState<{ password?: string; confirm?: string }>({});
    const [countdown, setCountdown] = useState(0);

    const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

    // Countdown timer for resend
    useEffect(() => {
        if (countdown <= 0) return;
        const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
        return () => clearTimeout(timer);
    }, [countdown]);

    // --- Step 1: Send OTP ---
    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await forgotPassword(email);
            setStep('otp');
            setCountdown(60);
            // Auto-focus the first OTP input after transition
            setTimeout(() => otpRefs.current[0]?.focus(), 100);
        } catch (err: any) {
            if (err.response?.status === 404 || err.response?.status === 200) {
                setStep('otp');
                setCountdown(60);
            } else {
                setError(err.response?.data?.error?.message || 'Something went wrong. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    // --- Step 2: Verify OTP ---
    const handleOtpChange = (index: number, value: string) => {
        if (!/^\d*$/.test(value)) return; // Only allow digits

        const newOtp = [...otp];
        newOtp[index] = value.slice(-1); // Only last digit
        setOtp(newOtp);
        setError('');

        // Auto-advance to next input
        if (value && index < 5) {
            otpRefs.current[index + 1]?.focus();
        }

        // Auto-submit when all 6 digits are entered
        const fullOtp = newOtp.join('');
        if (fullOtp.length === 6) {
            handleVerifyOtp(fullOtp);
        }
    };

    const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            otpRefs.current[index - 1]?.focus();
        }
    };

    const handleOtpPaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
        if (pastedData.length === 6) {
            const newOtp = pastedData.split('');
            setOtp(newOtp);
            handleVerifyOtp(pastedData);
        }
    };

    const handleVerifyOtp = async (otpCode: string) => {
        setLoading(true);
        setError('');

        try {
            const response = await verifyOtp(email, otpCode);
            setResetToken(response.data.resetToken);
            setStep('password');
        } catch (err: any) {
            const message = err.response?.data?.error?.message || 'Invalid verification code.';
            setError(message);
            // Clear OTP inputs on failure
            setOtp(['', '', '', '', '', '']);
            setTimeout(() => otpRefs.current[0]?.focus(), 100);
        } finally {
            setLoading(false);
        }
    };

    const handleResendOtp = async () => {
        if (countdown > 0) return;
        setLoading(true);
        setError('');
        setOtp(['', '', '', '', '', '']);

        try {
            await forgotPassword(email);
            setCountdown(60);
            setTimeout(() => otpRefs.current[0]?.focus(), 100);
        } catch {
            setError('Failed to resend code. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // --- Step 3: Reset Password ---
    const validatePassword = (): boolean => {
        const errors: { password?: string; confirm?: string } = {};
        if (password.length < 12) errors.password = 'Password must be at least 12 characters';
        if (!/[A-Z]/.test(password)) errors.password = 'Must contain at least 1 uppercase letter';
        if (!/[a-z]/.test(password)) errors.password = 'Must contain at least 1 lowercase letter';
        if (!/[0-9]/.test(password)) errors.password = 'Must contain at least 1 number';
        if (!/[^A-Za-z0-9]/.test(password)) errors.password = 'Must contain at least 1 special character';
        if (password !== confirmPassword) errors.confirm = 'Passwords do not match';
        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validatePassword()) return;

        setLoading(true);
        setError('');

        try {
            await resetPassword(resetToken, password);
            setStep('success');
            setTimeout(() => { window.location.href = '/login'; }, 3000);
        } catch (err: any) {
            const message = err.response?.data?.error?.message || 'Something went wrong.';
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    // --- Step indicator ---
    const stepNumber = step === 'email' ? 1 : step === 'otp' ? 2 : step === 'password' ? 3 : 3;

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
                {/* Step Progress (only show for steps 1-3) */}
                {step !== 'success' && (
                    <div className="flex items-center gap-2 mb-8 justify-center">
                        {[1, 2, 3].map((s) => (
                            <div key={s} className="flex items-center gap-2">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                                    s < stepNumber ? 'bg-primary-500 text-white' :
                                    s === stepNumber ? 'bg-primary-500/20 text-primary-400 ring-2 ring-primary-500' :
                                    'bg-white/5 text-gray-500'
                                }`}>
                                    {s < stepNumber ? '✓' : s}
                                </div>
                                {s < 3 && <div className={`w-8 h-0.5 ${s < stepNumber ? 'bg-primary-500' : 'bg-white/10'}`} />}
                            </div>
                        ))}
                    </div>
                )}

                <AnimatePresence mode="wait">
                    {/* ===== STEP 1: Enter Email ===== */}
                    {step === 'email' && (
                        <motion.div key="email" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                            <div className="text-center mb-8">
                                <div className="w-14 h-14 bg-primary-500/20 rounded-full flex items-center justify-center mx-auto mb-5">
                                    <Mail className="w-7 h-7 text-primary-400" />
                                </div>
                                <h1 className="text-3xl font-bold text-white mb-2">Forgot Password?</h1>
                                <p className="text-gray-400">
                                    Enter your email and we&apos;ll send you a verification code.
                                </p>
                            </div>

                            {error && (
                                <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl mb-6 text-sm">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleSendOtp} className="space-y-6">
                                <div>
                                    <label className="block text-gray-300 mb-2 text-sm font-medium">Email Address</label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all"
                                        placeholder="you@example.com"
                                        required
                                        autoFocus
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-primary-500 hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-colors shadow-lg shadow-primary-500/25 flex items-center justify-center gap-2"
                                >
                                    {loading ? <Loader2 size={20} className="animate-spin" /> : 'Send Verification Code'}
                                </button>
                            </form>

                            <div className="mt-8 text-center">
                                <Link href="/login" className="inline-flex items-center gap-2 text-gray-400 hover:text-gray-300 text-sm transition-colors">
                                    <ArrowLeft size={14} /> Back to Sign In
                                </Link>
                            </div>
                        </motion.div>
                    )}

                    {/* ===== STEP 2: Enter OTP ===== */}
                    {step === 'otp' && (
                        <motion.div key="otp" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                            <div className="text-center mb-8">
                                <div className="w-14 h-14 bg-primary-500/20 rounded-full flex items-center justify-center mx-auto mb-5">
                                    <KeyRound className="w-7 h-7 text-primary-400" />
                                </div>
                                <h1 className="text-3xl font-bold text-white mb-2">Enter Code</h1>
                                <p className="text-gray-400">
                                    We sent a 6-digit code to <span className="text-white font-medium">{email}</span>
                                </p>
                            </div>

                            {error && (
                                <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl mb-6 text-sm">
                                    {error}
                                </div>
                            )}

                            {/* OTP Input Boxes */}
                            <div className="flex gap-3 justify-center mb-6" onPaste={handleOtpPaste}>
                                {otp.map((digit, index) => (
                                    <input
                                        key={index}
                                        ref={(el) => { otpRefs.current[index] = el; }}
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={1}
                                        value={digit}
                                        onChange={(e) => handleOtpChange(index, e.target.value)}
                                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                        className="w-12 h-14 bg-white/5 border border-white/10 rounded-xl text-center text-white text-xl font-bold focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all"
                                    />
                                ))}
                            </div>

                            {loading && (
                                <div className="flex items-center justify-center gap-2 text-gray-400 mb-4">
                                    <Loader2 size={16} className="animate-spin" /> Verifying...
                                </div>
                            )}

                            {/* Resend */}
                            <div className="text-center text-sm">
                                {countdown > 0 ? (
                                    <p className="text-gray-500">Resend code in <span className="text-primary-400 font-medium">{countdown}s</span></p>
                                ) : (
                                    <button
                                        onClick={handleResendOtp}
                                        disabled={loading}
                                        className="text-primary-400 hover:text-primary-300 font-medium transition-colors"
                                    >
                                        Resend Code
                                    </button>
                                )}
                            </div>

                            <div className="mt-8 text-center">
                                <button
                                    onClick={() => { setStep('email'); setError(''); setOtp(['', '', '', '', '', '']); }}
                                    className="inline-flex items-center gap-2 text-gray-400 hover:text-gray-300 text-sm transition-colors"
                                >
                                    <ArrowLeft size={14} /> Use a different email
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {/* ===== STEP 3: New Password ===== */}
                    {step === 'password' && (
                        <motion.div key="password" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                            <div className="text-center mb-8">
                                <div className="w-14 h-14 bg-primary-500/20 rounded-full flex items-center justify-center mx-auto mb-5">
                                    <Lock className="w-7 h-7 text-primary-400" />
                                </div>
                                <h1 className="text-3xl font-bold text-white mb-2">Set New Password</h1>
                                <p className="text-gray-400">Choose a strong password for your account.</p>
                            </div>

                            {error && (
                                <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl mb-6 text-sm">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleResetPassword} className="space-y-5">
                                <div>
                                    <label className="block text-gray-300 mb-2 text-sm font-medium">New Password</label>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => { setPassword(e.target.value); if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: undefined })); }}
                                        className={`w-full bg-white/5 border rounded-xl px-4 py-3 text-white focus:outline-none transition-all ${
                                            fieldErrors.password ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500' : 'border-white/10 focus:border-primary-500 focus:ring-1 focus:ring-primary-500'
                                        }`}
                                        placeholder="••••••••••••"
                                        required
                                        autoFocus
                                    />
                                    {fieldErrors.password && <p className="text-red-400 text-xs mt-1.5">{fieldErrors.password}</p>}
                                    <p className="text-gray-500 text-xs mt-1.5">Min 12 chars, uppercase, lowercase, number, special character</p>
                                </div>

                                <div>
                                    <label className="block text-gray-300 mb-2 text-sm font-medium">Confirm New Password</label>
                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => { setConfirmPassword(e.target.value); if (fieldErrors.confirm) setFieldErrors(prev => ({ ...prev, confirm: undefined })); }}
                                        className={`w-full bg-white/5 border rounded-xl px-4 py-3 text-white focus:outline-none transition-all ${
                                            fieldErrors.confirm ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500' : 'border-white/10 focus:border-primary-500 focus:ring-1 focus:ring-primary-500'
                                        }`}
                                        placeholder="••••••••••••"
                                        required
                                    />
                                    {fieldErrors.confirm && <p className="text-red-400 text-xs mt-1.5">{fieldErrors.confirm}</p>}
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-primary-500 hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-colors shadow-lg shadow-primary-500/25 flex items-center justify-center gap-2"
                                >
                                    {loading ? <Loader2 size={20} className="animate-spin" /> : 'Reset Password'}
                                </button>
                            </form>
                        </motion.div>
                    )}

                    {/* ===== SUCCESS ===== */}
                    {step === 'success' && (
                        <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
                            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                                <ShieldCheck className="w-8 h-8 text-green-400" />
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
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
}

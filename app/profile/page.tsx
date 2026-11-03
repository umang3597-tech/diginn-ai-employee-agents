'use client';

import { useAuth } from '@/context/AuthContext';
import { motion } from 'framer-motion';
import { User, Mail, Shield, Calendar, LogOut } from 'lucide-react';

export default function ProfilePage() {
    const { user, logout, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen bg-dark-bg flex items-center justify-center pt-4">
                <div className="w-12 h-12 border-4 border-theme-green border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="min-h-screen bg-dark-bg flex items-center justify-center pt-4 px-4">
                <div className="glass-panel p-8 rounded-3xl text-center max-w-md w-full">
                    <h2 className="text-2xl font-bold text-white mb-4">Access Denied</h2>
                    <p className="text-gray-400 mb-6">Please sign in to view your profile.</p>
                    <a href="/login" className="inline-block bg-theme-green text-white px-8 py-3 rounded-xl font-bold hover:bg-theme-green/90 transition-colors">
                        Sign In
                    </a>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-dark-bg pt-4 pb-12 px-4 relative overflow-hidden">
            {/* Background Decorations */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
                <div className="absolute top-20 right-[-10%] w-[40%] h-[40%] bg-primary-500/10 rounded-full blur-[100px]"></div>
                <div className="absolute bottom-20 left-[-10%] w-[40%] h-[40%] bg-secondary-500/10 rounded-full blur-[100px]"></div>
            </div>

            <div className="max-w-4xl mx-auto relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="glass-panel rounded-3xl overflow-hidden"
                >
                    {/* Header Banner */}
                    <div className="h-48 bg-gradient-to-r from-gray-900 to-gray-800 relative">
                        <div className="absolute inset-0 bg-black/20"></div>
                    </div>

                    <div className="px-8 pb-8">
                        {/* Profile Info Header */}
                        <div className="relative -mt-16 mb-8 flex flex-col md:flex-row items-end md:items-center gap-6">
                            <div className="relative group">
                                {user.avatar ? (
                                    <img
                                        src={user.avatar}
                                        alt={user.name}
                                        className="w-32 h-32 rounded-full border-4 border-gray-900 shadow-xl object-cover"
                                    />
                                ) : (
                                    <div className="w-32 h-32 rounded-full border-4 border-gray-900 shadow-xl bg-gray-800 flex items-center justify-center text-4xl font-bold text-gray-400">
                                        {user.name.charAt(0).toUpperCase()}
                                    </div>
                                )}
                            </div>

                            <div className="flex-1 mb-2">
                                <h1 className="text-3xl font-bold text-white mb-1">{user.name}</h1>
                                <p className="text-gray-400 flex items-center gap-2">
                                    <span className={`inline-block w-2 h-2 rounded-full ${user.role === 'admin' ? 'bg-red-500' : 'bg-green-500'}`}></span>
                                    {user.role.charAt(0).toUpperCase() + user.role.slice(1)} Account
                                </p>
                            </div>

                            <button
                                onClick={logout}
                                className="mb-4 flex items-center gap-2 px-6 py-2.5 bg-white/5 hover:bg-red-500/10 text-gray-300 hover:text-red-400 border border-white/10 hover:border-red-500/50 rounded-xl transition-all font-medium"
                            >
                                <LogOut size={18} />
                                Sign Out
                            </button>
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-white/5 border border-white/5 rounded-2xl p-6 hover:bg-white/[0.07] transition-colors">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="p-3 bg-blue-500/20 text-blue-400 rounded-xl">
                                        <Mail size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-gray-400 text-sm font-medium">Email Address</h3>
                                        <p className="text-white font-medium break-all">{user.email}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white/5 border border-white/5 rounded-2xl p-6 hover:bg-white/[0.07] transition-colors">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="p-3 bg-purple-500/20 text-purple-400 rounded-xl">
                                        <Shield size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-gray-400 text-sm font-medium">Account Role</h3>
                                        <p className="text-white font-medium capitalize">{user.role}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white/5 border border-white/5 rounded-2xl p-6 hover:bg-white/[0.07] transition-colors">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl">
                                        <User size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-gray-400 text-sm font-medium">User ID</h3>
                                        <p className="text-white font-medium font-mono text-sm opacity-80">{user._id}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white/5 border border-white/5 rounded-2xl p-6 hover:bg-white/[0.07] transition-colors">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="p-3 bg-orange-500/20 text-orange-400 rounded-xl">
                                        <Calendar size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-gray-400 text-sm font-medium">Last Login</h3>
                                        <p className="text-white font-medium">
                                            {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'N/A'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </motion.div>
            </div>
        </div>
    );
}

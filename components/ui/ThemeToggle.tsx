'use client';

import { motion } from 'framer-motion';
import { useTheme } from '@/context/ThemeContext';

export default function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();
    const isDark = theme === 'dark';

    return (
        <button
            onClick={toggleTheme}
            className="relative w-16 h-8 rounded-full p-1 transition-all duration-500 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            style={{
                background: isDark
                    ? 'linear-gradient(to bottom, #1e3a8a, #312e81)' // Night sky gradient
                    : 'linear-gradient(to bottom, #60a5fa, #93c5fd)', // Day sky gradient
            }}
            aria-label="Toggle Theme"
        >
            {/* Stars (visible only in dark mode) */}
            {isDark && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0, 1, 0.5, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute top-2 left-3 w-1 h-1 bg-white rounded-full"
                    />
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0, 0.5, 1, 0.5] }}
                        transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
                        className="absolute top-1.5 right-4 w-0.5 h-0.5 bg-white rounded-full"
                    />
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0, 1, 0.3, 1] }}
                        transition={{ duration: 3, repeat: Infinity, delay: 1 }}
                        className="absolute bottom-2 left-8 w-0.5 h-0.5 bg-white rounded-full"
                    />
                </>
            )}

            {/* Clouds (visible only in light mode) */}
            {!isDark && (
                <>
                    <motion.div
                        animate={{ x: [-2, 2, -2] }}
                        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute top-1 left-2 flex gap-0.5"
                    >
                        <div className="w-1.5 h-1 bg-white/40 rounded-full" />
                        <div className="w-1 h-1 bg-white/40 rounded-full" />
                    </motion.div>
                    <motion.div
                        animate={{ x: [2, -2, 2] }}
                        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                        className="absolute bottom-1.5 right-3 flex gap-0.5"
                    >
                        <div className="w-1 h-0.5 bg-white/30 rounded-full" />
                        <div className="w-1.5 h-0.5 bg-white/30 rounded-full" />
                    </motion.div>
                </>
            )}

            {/* Toggle Circle with Sun/Moon */}
            <motion.div
                className="relative w-6 h-6 rounded-full shadow-lg flex items-center justify-center"
                animate={{
                    x: isDark ? 0 : 32,
                }}
                transition={{
                    type: 'spring',
                    stiffness: 500,
                    damping: 30,
                }}
                style={{
                    background: isDark
                        ? 'linear-gradient(145deg, #f3f4f6, #e5e7eb)' // Moon - silver/gray
                        : 'linear-gradient(145deg, #fbbf24, #f59e0b)', // Sun - yellow/orange
                }}
            >
                {/* Moon Craters */}
                {isDark && (
                    <>
                        <div className="absolute top-1 left-1 w-1.5 h-1.5 bg-gray-400/40 rounded-full" />
                        <div className="absolute bottom-1 right-1.5 w-1 h-1 bg-gray-400/30 rounded-full" />
                    </>
                )}

                {/* Sun Rays */}
                {!isDark && (
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                        className="absolute inset-0"
                    >
                        {[...Array(8)].map((_, i) => (
                            <div
                                key={i}
                                className="absolute top-1/2 left-1/2 w-0.5 h-1.5 bg-yellow-300/60 rounded-full"
                                style={{
                                    transform: `rotate(${i * 45}deg) translateY(-12px)`,
                                    transformOrigin: 'center',
                                }}
                            />
                        ))}
                    </motion.div>
                )}

                {/* Glow Effect */}
                <motion.div
                    className="absolute inset-0 rounded-full"
                    animate={{
                        boxShadow: isDark
                            ? '0 0 10px rgba(255, 255, 255, 0.3)'
                            : '0 0 15px rgba(251, 191, 36, 0.6)',
                    }}
                    transition={{ duration: 0.5 }}
                />
            </motion.div>
        </button>
    );
}

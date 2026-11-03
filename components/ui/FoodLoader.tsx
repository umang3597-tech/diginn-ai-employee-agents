'use client';

import { motion } from 'framer-motion';
import React from 'react';

export default function FoodLoader() {
    return (
        <div className="flex flex-col items-center justify-center h-64 w-full">
            <div className="relative w-32 h-32">
                {/* Food Item (Pancake/Burger) */}
                <motion.div
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-3 bg-amber-400 rounded-full z-20"
                    animate={{
                        y: [40, -60, 40], // Jump up and down
                        rotate: [0, 360, 0], // Flip
                        scaleY: [1, 0.8, 1] // Squash and stretch
                    }}
                    transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                        times: [0, 0.5, 1]
                    }}
                >
                    {/* Details on food */}
                    <div className="absolute top-1 left-2 w-2 h-1 bg-amber-600/30 rounded-full"></div>
                    <div className="absolute top-1 right-3 w-3 h-1 bg-amber-600/30 rounded-full"></div>
                </motion.div>

                {/* Frying Pan */}
                <motion.div
                    className="absolute bottom-8 left-1/2 -translate-x-1/2 w-24 h-6 bg-slate-700 rounded-b-full z-10"
                    animate={{
                        y: [0, -10, 0], // Toss motion
                        rotate: [0, -5, 0] // Slight tilt
                    }}
                    transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                        times: [0, 0.5, 1]
                    }}
                >
                    {/* Pan Handle */}
                    <div className="absolute right-full top-1/2 -translate-y-1/2 w-16 h-3 bg-slate-800 rounded-l-full origin-right transform -rotate-6"></div>
                    {/* Pan Rim */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-slate-600 rounded-full"></div>
                </motion.div>

                {/* Shadow */}
                <motion.div
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-20 h-2 bg-black/20 rounded-full blur-sm"
                    animate={{
                        scale: [1, 0.5, 1],
                        opacity: [0.5, 0.2, 0.5]
                    }}
                    transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                />
            </div>
            <motion.p
                className="mt-4 text-gray-400 font-medium tracking-widest uppercase text-sm"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
            >
                Cooking...
            </motion.p>
        </div>
    );
}

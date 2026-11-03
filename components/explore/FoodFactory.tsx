'use client';

import { motion } from 'framer-motion';
import React from 'react';

export default function FoodFactory() {
    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10 bg-[var(--bg-primary)]">
            {/* Isometric Container */}
            <div className="absolute inset-0 flex items-center justify-center transform rotate-x-[60deg] rotate-z-[45deg] scale-[0.8] md:scale-100">

                {/* Factory Floor Grid */}
                <div className="absolute inset-[-100%] bg-[linear-gradient(var(--border-color)_1px,transparent_1px),linear-gradient(90deg,var(--border-color)_1px,transparent_1px)] bg-[size:40px_40px] [transform:translateZ(-100px)] opacity-20"></div>

                {/* Processing Machines */}
                <Machine
                    position="top-[45%] left-[25%]"
                    color="bg-blue-500"
                    delay={0}
                />
                <Machine
                    position="top-[45%] right-[25%]"
                    color="bg-purple-500"
                    delay={1}
                />
                <Machine
                    position="top-[15%] left-[45%]"
                    color="bg-green-500"
                    delay={0.5}
                />

                {/* Floating Particles/Steam */}
                <Steam position="top-[40%] left-[25%]" />
                <Steam position="top-[40%] right-[25%]" />

            </div>

            {/* Vignette & Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)] via-transparent to-[var(--bg-primary)] opacity-80"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--bg-primary)] via-transparent to-[var(--bg-primary)] opacity-80"></div>
        </div>
    );
}

function ConveyorTrack({ width, position, color, direction, speed, items, rotate = 0 }: any) {
    return (
        <div
            className={`absolute ${width} h-24 ${position} ${color} backdrop-blur-sm border-y-2 overflow-hidden flex items-center shadow-[0_0_30px_rgba(0,0,0,0.5)]`}
            style={{ transform: `${position.includes('translate') ? '' : 'translate(-50%, -50%)'} rotate(${rotate}deg)` }}
        >
            {/* Moving Belt Texture */}
            <motion.div
                className="absolute inset-0 flex"
                animate={{ x: direction === 'right' ? [0, -50] : [-50, 0] }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
                {Array.from({ length: 40 }).map((_, i) => (
                    <div key={i} className="w-12 h-full border-r border-white/5 bg-gradient-to-r from-transparent to-white/5"></div>
                ))}
            </motion.div>

            {/* Items Container */}
            <div className="absolute inset-0 flex items-center">
                <motion.div
                    className="flex gap-32 px-16"
                    animate={{ x: direction === 'right' ? ['0%', '-50%'] : ['-50%', '0%'] }}
                    transition={{ duration: speed, repeat: Infinity, ease: "linear" }}
                >
                    {[...items, ...items, ...items].map((item: string, i: number) => (
                        <div key={i} className="relative group">
                            <div className="text-5xl transform -rotate-45 filter drop-shadow-[0_10px_10px_rgba(0,0,0,0.5)] transition-transform duration-300 group-hover:scale-125 group-hover:-translate-y-4">
                                {item}
                            </div>
                            {/* Item Shadow */}
                            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-8 h-2 bg-black/40 blur-sm rounded-full"></div>
                        </div>
                    ))}
                </motion.div>
            </div>
        </div>
    );
}

function Machine({ position, color, delay }: any) {
    return (
        <div className={`absolute ${position} -translate-x-1/2 -translate-y-1/2 z-10`}>
            {/* Machine Base */}
            <div className={`w-32 h-32 ${color}/10 border-2 border-${color}/50 rounded-xl backdrop-blur-md shadow-[0_0_50px_rgba(0,0,0,0.5)] flex items-center justify-center relative overflow-hidden`}>
                {/* Pulsing Core */}
                <motion.div
                    className={`w-16 h-16 ${color} rounded-full opacity-50 blur-md`}
                    animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 2, delay: delay, repeat: Infinity, ease: "easeInOut" }}
                />

                {/* Rotating Ring */}
                <motion.div
                    className={`absolute inset-4 border-2 border-dashed border-${color}/30 rounded-full`}
                    animate={{ rotate: 360 }}
                    transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                />

                {/* Piston Effect */}
                <motion.div
                    className={`absolute top-0 left-1/2 -translate-x-1/2 w-8 h-full ${color}/20`}
                    animate={{ height: ['0%', '100%', '0%'] }}
                    transition={{ duration: 3, delay: delay, repeat: Infinity, ease: "easeInOut" }}
                />
            </div>
        </div>
    );
}

function Steam({ position }: { position: string }) {
    return (
        <div className={`absolute ${position} -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none`}>
            {Array.from({ length: 3 }).map((_, i) => (
                <motion.div
                    key={i}
                    className="absolute top-0 left-0 w-8 h-8 bg-white rounded-full blur-xl"
                    initial={{ opacity: 0, scale: 0.5, y: 0 }}
                    animate={{ opacity: [0, 0.4, 0], scale: [0.5, 2], y: -100 }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        delay: i * 0.6,
                        ease: "easeOut"
                    }}
                />
            ))}
        </div>
    );
}

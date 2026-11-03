'use client';

import { motion } from 'framer-motion';
import React from 'react';

export default function HeroFoodFactory() {
    return (
        <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
            {/* Isometric Container - 2D Isometric Projection */}
            <div className="relative w-[300px] h-[300px] md:w-[400px] md:h-[400px] transform scale-[0.8] md:scale-100">

                {/* FACTORY FLOOR */}
                <div className="absolute inset-0 bg-[#f0f4f8] rounded-[40px] shadow-[20px_20px_60px_rgba(0,0,0,0.1),-20px_-20px_60px_rgba(255,255,255,0.8)] border-[8px] border-white">
                    {/* Subtle Grid Texture */}
                    <div className="absolute inset-4 bg-white rounded-[32px] overflow-hidden opacity-60">
                        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.03)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
                    </div>
                </div>

                {/* AGV / FORKLIFT TRACK */}
                <AGVTrack />

                {/* MAIN CONVEYOR SYSTEM */}
                <div className="absolute inset-16 border-[12px] border-[#e2e8f0] bg-[#f8fafc] rounded-[24px] shadow-[5px_5px_15px_rgba(0,0,0,0.05)]">
                    <ConveyorBelt />
                </div>

                {/* CENTRAL PROCESSING UNIT */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-36 h-36 bg-white rounded-full shadow-[10px_10px_30px_rgba(0,0,0,0.1)] border-4 border-[#e2e8f0] flex items-center justify-center z-10">
                    {/* Rotating Gears */}
                    <motion.div
                        className="absolute w-28 h-28 border-4 border-dashed border-blue-200 rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                    />
                    <motion.div
                        className="absolute w-20 h-20 border-4 border-dashed border-pink-200 rounded-full"
                        animate={{ rotate: -360 }}
                        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                    />

                    {/* Core Dome */}
                    <div className="relative w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full shadow-inner flex items-center justify-center overflow-hidden">
                        <motion.div
                            className="w-full h-full bg-gradient-to-tr from-transparent via-white to-transparent opacity-50"
                            animate={{ rotate: 360 }}
                            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                        />
                    </div>
                </div>

                {/* MACHINES & ROBOTICS */}
                <RoboticArm position="top-[-20px] left-1/2 -translate-x-1/2" delay={0} color="bg-blue-400" />
                <RoboticArm position="bottom-[-20px] left-1/2 -translate-x-1/2" delay={2} rotate={180} color="bg-purple-400" />

                <StampingMachine position="left-[-10px] top-1/2 -translate-y-1/2" delay={1} />
                <StampingMachine position="right-[-10px] top-1/2 -translate-y-1/2" delay={3} />

                {/* FLOATING PARTICLES (Steam/Magic) */}
                <Particles />
            </div>
        </div>
    );
}

function AGVTrack() {
    return (
        <div className="absolute inset-2 pointer-events-none">
            {/* AGV 1 */}
            <motion.div
                className="absolute w-8 h-10 bg-yellow-300 rounded-lg shadow-lg flex items-center justify-center z-0"
                // Simulating movement along a square path
                initial={{ top: '10%', left: '10%' }}
                animate={{
                    top: ['10%', '10%', '85%', '85%', '10%'],
                    left: ['10%', '85%', '85%', '10%', '10%'],
                    rotate: [0, 0, 90, 90, 180, 180, 270, 270, 360]
                }}
                transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
            >
                <div className="w-6 h-6 bg-yellow-400 rounded border border-yellow-500/20"></div>
                {/* Blinking Light */}
                <motion.div
                    className="absolute -top-2 right-1 w-2 h-2 bg-red-500 rounded-full"
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ duration: 0.5, repeat: Infinity }}
                />
            </motion.div>
        </div>
    );
}

function ConveyorBelt() {
    const items = [
        { icon: '🍞', color: 'bg-amber-100' },
        { icon: '🧀', color: 'bg-yellow-100' },
        { icon: '🍎', color: 'bg-red-100' },
        { icon: '🥕', color: 'bg-orange-100' },
        { icon: '🧁', color: 'bg-pink-100' },
        { icon: '🥦', color: 'bg-green-100' },
        { icon: '🥩', color: 'bg-rose-100' },
        { icon: '🍪', color: 'bg-stone-100' },
    ];

    return (
        <div className="absolute inset-0 overflow-hidden rounded-[16px]">
            {/* Moving Belt Texture */}
            <motion.div
                className="absolute inset-[-50%] w-[200%] h-[200%] bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(0,0,0,0.03)_10px,rgba(0,0,0,0.03)_20px)]"
                animate={{ rotate: 360 }}
                transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
            />

            {/* Food Items */}
            <FoodItemOrbit radius={105} speed={8} items={items} />
        </div>
    );
}

function FoodItemOrbit({ radius, speed, items }: { radius: number, speed: number, items: any[] }) {
    return (
        <motion.div
            className="absolute top-1/2 left-1/2 w-full h-full -translate-x-1/2 -translate-y-1/2"
            animate={{ rotate: 360 }}
            transition={{ duration: speed, repeat: Infinity, ease: "linear" }}
        >
            {items.map((item, i) => {
                const angle = (i / items.length) * 360;
                const x = Math.cos(angle * (Math.PI / 180)) * radius;
                const y = Math.sin(angle * (Math.PI / 180)) * radius;

                return (
                    <div
                        key={i}
                        className="absolute top-1/2 left-1/2 w-12 h-12 -ml-6 -mt-6 flex items-center justify-center"
                        style={{ transform: `translate(${x}px, ${y}px)` }}
                    >
                        <motion.div
                            className={`w-10 h-10 ${item.color} rounded-xl shadow-sm flex items-center justify-center text-xl transform -rotate-45 border border-white/50`}
                            animate={{ rotate: -360 }} // Counter-rotate
                            transition={{ duration: speed, repeat: Infinity, ease: "linear" }}
                        >
                            {item.icon}
                        </motion.div>
                        {/* Soft Shadow */}
                        <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-8 h-2 bg-black/10 blur-sm rounded-full"></div>
                    </div>
                );
            })}
        </motion.div>
    );
}

function RoboticArm({ position, delay, rotate = 0, color }: any) {
    return (
        <div
            className={`absolute ${position} w-12 h-20 flex flex-col items-center origin-bottom z-20`}
            style={{ transform: `rotate(${rotate}deg)` }}
        >
            {/* Base */}
            <div className="w-10 h-10 bg-white rounded-full border-4 border-gray-100 shadow-lg z-10 flex items-center justify-center">
                <div className={`w-4 h-4 ${color} rounded-full`}></div>
            </div>

            {/* Arm Segments */}
            <motion.div
                className="w-3 h-14 bg-gray-200 rounded-full origin-bottom -mt-5 border border-white"
                animate={{ rotateX: [0, 25, 0] }}
                transition={{ duration: 2, delay, repeat: Infinity, ease: "easeInOut" }}
            >
                {/* Claw Head */}
                <motion.div
                    className={`absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-8 ${color} rounded-lg shadow-md flex items-center justify-center`}
                    animate={{ scale: [1, 0.9, 1] }}
                    transition={{ duration: 0.5, delay: delay + 0.5, repeat: Infinity, repeatDelay: 1.5 }}
                >
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                </motion.div>
            </motion.div>
        </div>
    );
}

function StampingMachine({ position, delay }: any) {
    return (
        <div className={`absolute ${position} z-20 flex flex-col items-center`}>
            {/* Piston Housing */}
            <div className="w-12 h-16 bg-white rounded-xl border-2 border-gray-100 shadow-lg flex flex-col items-center justify-end pb-2 relative overflow-visible">
                {/* Top Cap */}
                <div className="absolute -top-2 w-14 h-4 bg-gray-200 rounded-full"></div>

                {/* Moving Piston */}
                <motion.div
                    className="w-6 h-12 bg-gradient-to-b from-gray-300 to-gray-100 rounded-b-lg"
                    animate={{ height: [10, 40, 10] }}
                    transition={{ duration: 1, delay, repeat: Infinity, ease: "easeInOut", repeatDelay: 1 }}
                >
                    <div className="absolute bottom-0 left-0 w-full h-2 bg-red-400 rounded-b-lg opacity-50"></div>
                </motion.div>
            </div>
            {/* Shadow on floor */}
            <div className="w-14 h-4 bg-black/5 blur-md rounded-full mt-[-5px]"></div>
        </div>
    );
}

function Particles() {
    return (
        <div className="absolute inset-0 pointer-events-none z-30">
            {Array.from({ length: 8 }).map((_, i) => (
                <motion.div
                    key={i}
                    className="absolute w-2 h-2 bg-white rounded-full blur-[1px]"
                    initial={{
                        x: Math.random() * 300,
                        y: Math.random() * 300,
                        opacity: 0,
                        scale: 0
                    }}
                    animate={{
                        y: [0, -60],
                        opacity: [0, 0.6, 0],
                        scale: [0, 1.5, 0]
                    }}
                    transition={{
                        duration: 3 + Math.random() * 2,
                        repeat: Infinity,
                        delay: Math.random() * 2,
                        ease: "easeOut"
                    }}
                />
            ))}
        </div>
    );
}

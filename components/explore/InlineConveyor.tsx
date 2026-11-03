'use client';

import { motion } from 'framer-motion';

const FOOD_ITEMS = ['🍔', '🍟', '🥤', '🍕', '🌮', '🍜', '🍣', '🥗', '🍩', '🍦'];

export default function InlineConveyor() {
    return (
        <div className="relative w-full h-12 sm:h-14 md:h-16 lg:h-20 overflow-hidden">
            {/* Conveyor Belt Track */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-900/20 to-transparent border-y border-blue-500/20 backdrop-blur-sm">
                {/* Moving Belt Texture */}
                <motion.div
                    className="absolute inset-0 flex"
                    animate={{ x: [0, -48] }}
                    transition={{ duration: 0.5, repeat: Infinity, ease: "linear" }}
                >
                    {Array.from({ length: 60 }).map((_, i) => (
                        <div key={i} className="w-8 sm:w-10 md:w-12 h-full border-r border-white/5 bg-gradient-to-r from-transparent to-white/5 flex-shrink-0" />
                    ))}
                </motion.div>

                {/* Food Items */}
                <div className="absolute inset-0 flex items-center">
                    <motion.div
                        className="flex gap-8 sm:gap-12 md:gap-16 lg:gap-24 px-4 sm:px-6 md:px-8"
                        animate={{ x: ['0%', '-50%'] }}
                        transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                    >
                        {[...FOOD_ITEMS, ...FOOD_ITEMS, ...FOOD_ITEMS, ...FOOD_ITEMS].map((item, i) => (
                            <div key={i} className="relative group flex-shrink-0">
                                <div className="text-xl sm:text-2xl md:text-3xl lg:text-4xl filter drop-shadow-lg transition-transform duration-300 hover:scale-125 hover:-translate-y-1">
                                    {item}
                                </div>
                                {/* Item Shadow */}
                                <div className="absolute -bottom-1 sm:-bottom-2 left-1/2 -translate-x-1/2 w-4 sm:w-5 md:w-6 h-1 bg-black/30 blur-sm rounded-full" />
                            </div>
                        ))}
                    </motion.div>
                </div>
            </div>

            {/* Gradient Edges for fade effect */}
            <div className="absolute inset-y-0 left-0 w-8 sm:w-12 md:w-16 lg:w-32 bg-gradient-to-r from-[var(--bg-primary)] to-transparent z-10" />
            <div className="absolute inset-y-0 right-0 w-8 sm:w-12 md:w-16 lg:w-32 bg-gradient-to-l from-[var(--bg-primary)] to-transparent z-10" />
        </div>
    );
}

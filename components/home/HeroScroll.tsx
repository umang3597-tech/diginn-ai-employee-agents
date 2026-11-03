'use client';


// Force deploy: Fixed visual assets
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';

// Premium Glass Card — Floating 3D effect with color graded food
function FoodCard({
    src,
    alt,
    delay = 0,
    floatDirection = 'up',
    className = '',
    imageClassName = '',
    glowColor = '#c9a84c', // Dynamic glow color
    energyHaloColors, // Optional: ['#color1', '#color2', '#color3'] for mobile halo
}: {
    src: string;
    alt: string;
    delay?: number;
    floatDirection?: 'up' | 'down';
    className?: string;
    imageClassName?: string;
    glowColor?: string;
    energyHaloColors?: string[];
}) {
    const floatY = floatDirection === 'up' ? [0, -12, 0] : [0, 12, 0];

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay, ease: 'easeOut' }}
            className={`relative w-[280px] h-[280px] flex items-center justify-center group isolate ${className}`}
        >
            {/* Neon Energy Halo (Mobile) z-0 */}
            {energyHaloColors && (
                <div
                    className="hero-energy-halo z-0"
                    style={{
                        '--halo-color-1': energyHaloColors[0],
                        '--halo-color-2': energyHaloColors[1],
                        '--halo-color-3': energyHaloColors[2],
                    } as React.CSSProperties}
                />
            )}

            {/* Back Frame: ~-7° rotation (anticlockwise), offset slightly Up/Left z-10 */}
            <div
                className="hero-glass-square transition-colors duration-500 z-10"
                style={{
                    transform: 'translate(-58%, -58%) rotate(-7deg)',
                    borderColor: glowColor,
                    boxShadow: `0 0 15px ${glowColor}40, inset 0 0 10px ${glowColor}20`
                }}
            />

            {/* Front Frame: ~-3° rotation (anticlockwise), centered z-10 */}
            <div
                className="hero-glass-square transition-colors duration-500 z-10"
                style={{
                    transform: 'translate(-50%, -50%) rotate(-3deg)',
                    borderColor: glowColor,
                    boxShadow: `0 0 15px ${glowColor}40, inset 0 0 10px ${glowColor}20`
                }}
            />

            {/* Radial Glow behind food z-10 */}
            <div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-[90%] blur-[70px] rounded-full pointer-events-none z-10 opacity-80 group-hover:opacity-100 transition-opacity duration-500"
                style={{ backgroundColor: glowColor }}
            />

            <motion.div
                animate={{ y: floatY }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: delay * 0.5 }}
                className={`relative w-full h-full flex items-center justify-center z-20 ${imageClassName}`}
            >
                <Image
                    src={src}
                    alt={alt}
                    width={380}
                    height={380}
                    className="object-contain drop-shadow-[0_40px_80px_rgba(0,0,0,0.8)] filter brightness-110 contrast-125 saturate-[1.2] transition-transform duration-500 group-hover:scale-110"
                    priority
                />
            </motion.div>
        </motion.div>
    );
}

export default function HeroScroll() {
    const { t } = useLanguage();

    return (
        <div className="relative w-full hero-bg-gradient overflow-hidden pt-14 md:pt-24 pb-0">
            {/* Deep ambient glow behind center */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-[#c9a84c]/5 rounded-full blur-[160px] pointer-events-none" />

            {/* Premium Gold Dust Particles */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {[...Array(8)].map((_, i) => (
                    <motion.div
                        key={i}
                        animate={{
                            y: [0, -50, 0],
                            opacity: [0.1, 0.4, 0.1],
                            scale: [1, 1.5, 1],
                        }}
                        transition={{
                            duration: 7 + i * 0.9,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: i * 0.4,
                        }}
                        className="absolute w-1 h-1 bg-[#c9a84c] rounded-full shadow-[0_0_10px_#c9a84c]"
                        style={{
                            left: `${5 + i * 14}%`,
                            top: `${10 + (i % 3) * 35}%`,
                        }}
                    />
                ))}
            </div>

            {/* ===== DESKTOP LAYOUT ===== */}
            <div className="hidden md:block max-w-[1400px] mx-auto px-8">
                <div className="relative min-h-[85vh] flex items-center justify-center">

                    {/* Top-left: Burger — Large, bursting out */}
                    <div className="absolute top-[8%] left-[2%] w-[280px] h-[250px] z-[1]">
                        <FoodCard
                            src="/assets/hero_new_burger.png"
                            alt="Premium 3D Burger"
                            delay={0.2}
                            floatDirection="up"
                            imageClassName="-mt-12 -ml-10 scale-140 origin-bottom-right drop-shadow-[0_40px_80px_rgba(0,0,0,0.8)]"
                            glowColor="#f97316" // Orange glow
                        />
                    </div>

                    {/* Top-right: Pizza — Melting details */}
                    <div className="absolute top-[5%] right-[2%] w-[270px] h-[240px] z-[1]">
                        <FoodCard
                            src="/assets/hero_new_pizza.png"
                            alt="Premium 3D Pizza"
                            delay={0.4}
                            floatDirection="down"
                            imageClassName="-mt-8 -mr-6 scale-125 origin-bottom-left"
                            glowColor="#eab308" // Yellow glow
                        />
                    </div>

                    {/* Bottom-left: Dessert — Rich texture */}
                    <div className="absolute bottom-[8%] left-[2%] w-[270px] h-[240px] z-[1]">
                        <FoodCard
                            src="/assets/hero_new_dessert.png"
                            alt="Premium 3D Dessert"
                            delay={0.6}
                            floatDirection="down"
                            imageClassName="scale-115 origin-top-right"
                            glowColor="#db2777" // Pink/Rose glow (berries)
                        />
                    </div>

                    {/* Bottom-right: Sushi — Vibrant */}
                    <div className="absolute bottom-[8%] right-[2%] w-[280px] h-[250px] z-[1]">
                        <FoodCard
                            src="/assets/hero_new_sushi.png"
                            alt="Premium 3D Sushi"
                            delay={0.8}
                            floatDirection="up"
                            imageClassName="-mb-6 -mr-6 scale-125 origin-top-left"
                            glowColor="#a855f7" // Purple glow
                        />
                    </div>

                    {/* Center Text */}
                    <div className="relative z-10 text-center max-w-3xl mx-auto">
                        <motion.h1
                            initial={{ opacity: 0, y: 50 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1.2, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                            className="text-7xl lg:text-9xl font-bold text-[#F5E6D3] leading-[1.05] mb-8 tracking-tight"
                            style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
                        >
                            Experience
                            <br />
                            <span className="bg-gradient-to-r from-[#F5E6D3] via-[#fff5e6] to-[#c9a84c] text-transparent bg-clip-text drop-shadow-[0_4px_30px_rgba(201,168,76,0.4)]">
                                Visual Delight
                            </span>
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.3 }}
                            className="text-gray-300 text-xl lg:text-2xl mb-14 max-w-xl mx-auto leading-relaxed tracking-wide font-light"
                        >
                            From Solo Dines to Grand Celebrations, Every Experience Perfectly Reserved.
                        </motion.p>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.5 }}
                        >
                            <Link
                                href="/explore"
                                className="inline-block px-14 py-5 border border-[#c9a84c]/80 bg-[#c9a84c]/10 text-[#F5E6D3] rounded-xl font-bold text-xl tracking-wider
                                           hover:bg-[#c9a84c]/20 hover:border-[#c9a84c] hover:shadow-[0_0_40px_rgba(201,168,76,0.3)] hover:scale-105 transition-all duration-300 backdrop-blur-md"
                            >
                                Start Exploring
                            </Link>
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* ===== MOBILE LAYOUT ===== */}
            <div className="md:hidden px-4 pb-16 flex flex-col pt-4">

                {/* Title (Middle) -> Now Top in Order */}
                <div className="text-center z-10 relative">
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="text-5xl font-bold text-[#F5E6D3] leading-[1.05] mb-6"
                        style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
                    >
                        Experience
                        <br />
                        <span className="bg-gradient-to-r from-[#F5E6D3] via-[#fff5e6] to-[#c9a84c] text-transparent bg-clip-text">
                            Visual Delight
                        </span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="text-gray-300 text-lg leading-relaxed max-w-xs mx-auto mb-8 font-light"
                    >
                        From Solo Dines to Grand Celebrations, Every Experience Perfectly Reserved.
                    </motion.p>
                </div>

                {/* Two food images side-by-side (Top) -> Now Below Title */}
                <div className="grid grid-cols-2 gap-2 mb-8 max-w-sm mx-auto w-full h-[200px]">
                    <div className="h-full relative">
                        <FoodCard
                            src="/assets/hero_new_burger.png"
                            alt="Premium Burger"
                            delay={0.3}
                            floatDirection="up"
                            className="w-full h-full"
                            imageClassName="scale-125 origin-bottom"
                            glowColor="#f97316"
                            energyHaloColors={['#22c55e', '#eab308', '#22c55e']} // Green/Yellow Halo
                        />
                    </div>
                    <div className="h-full relative">
                        <FoodCard
                            src="/assets/hero_new_pizza.png"
                            alt="Premium Pizza"
                            delay={0.5}
                            floatDirection="down"
                            className="w-full h-full"
                            imageClassName="scale-125 origin-bottom"
                            glowColor="#d946ef"
                            energyHaloColors={['#a855f7', '#ec4899', '#a855f7']} // Purple/Pink Halo
                        />
                    </div>
                </div>

                {/* CTA Button (Bottom) */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.4 }}
                    className="text-center z-10"
                >
                    <Link
                        href="/explore"
                        className="inline-block px-10 py-4 bg-[#c9a84c] text-[#0d1321] rounded-xl font-bold text-lg tracking-wide shadow-[0_0_30px_rgba(201,168,76,0.4)]
                                   hover:bg-[#e0bb55] transition-all duration-300"
                    >
                        Start Exploring
                    </Link>
                </motion.div>
            </div>
        </div>
    );
}

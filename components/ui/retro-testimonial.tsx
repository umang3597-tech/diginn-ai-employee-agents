"use client";

import React, { useEffect, useRef, useState } from "react";

import Image, { ImageProps } from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Quote, X } from "lucide-react";

import { cn } from "@/lib/utils";

// ===== Types and Interfaces =====
export interface iTestimonial {
    name: string;
    designation: string;
    description: string;
    profileImage: string;
}

interface iCarouselProps {
    items: React.ReactElement<{
        testimonial: iTestimonial;
        index: number;
        layout?: boolean;
        onCardClose: () => void;
        onSelect?: () => void;
    }>[];
    initialScroll?: number;
}

// ===== Custom Hooks =====
const useOutsideClick = (
    ref: React.RefObject<HTMLDivElement | null>,
    onOutsideClick: () => void,
) => {
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent | TouchEvent) => {
            if (!ref.current || ref.current.contains(event.target as Node)) {
                return;
            }
            onOutsideClick();
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("touchstart", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("touchstart", handleClickOutside);
        };
    }, [ref, onOutsideClick]);
};

// ===== Components =====
const Carousel = ({ items, initialScroll = 0 }: iCarouselProps) => {
    const carouselRef = React.useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = React.useState(false);
    const [canScrollRight, setCanScrollRight] = React.useState(true);

    const checkScrollability = () => {
        if (carouselRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = carouselRef.current;
            setCanScrollLeft(scrollLeft > 0);
            setCanScrollRight(scrollLeft < scrollWidth - clientWidth);
        }
    };

    const handleScrollLeft = () => {
        if (carouselRef.current) {
            carouselRef.current.scrollBy({ left: -300, behavior: "smooth" });
        }
    };

    const handleScrollRight = () => {
        if (carouselRef.current) {
            carouselRef.current.scrollBy({ left: 300, behavior: "smooth" });
        }
    };

    const handleCardClose = (index: number) => {
        if (carouselRef.current) {
            const cardWidth = isMobile() ? 230 : 384;
            const gap = isMobile() ? 4 : 8;
            const scrollPosition = (cardWidth + gap) * (index + 1);
            carouselRef.current.scrollTo({
                left: scrollPosition,
                behavior: "smooth",
            });
        }
    };

    const isMobile = () => {
        return window && window.innerWidth < 768;
    };

    useEffect(() => {
        if (carouselRef.current) {
            carouselRef.current.scrollLeft = initialScroll;
            checkScrollability();
        }
    }, [initialScroll]);

    return (
        <div className="relative w-full mt-10">
            <div
                className="flex w-full overflow-x-scroll overscroll-x-auto scroll-smooth [scrollbar-width:none] py-5"
                ref={carouselRef}
                onScroll={checkScrollability}
            >
                <div
                    className={cn(
                        "absolute right-0 z-[1000] h-auto w-[5%] overflow-hidden bg-gradient-to-l from-[var(--bg-primary)] to-transparent",
                    )}
                />
                <div
                    className={cn(
                        "flex flex-col md:flex-row justify-start gap-4 pl-3",
                        "max-w-7xl mx-auto", // Increased max-width for better layout
                    )}
                >
                    {items.map((item, index) => {
                        return (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                    transition: {
                                        duration: 0.5,
                                        delay: 0.2 * index,
                                        ease: "easeOut",
                                        once: true,
                                    },
                                }}
                                key={`card-${index}`}
                                className="last:pr-[5%] md:last:pr-[33%] rounded-3xl"
                            >
                                {React.cloneElement(item, {
                                    onCardClose: () => {
                                        return handleCardClose(index);
                                    },
                                })}
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </div>

    );
};

const TestimonialCard = ({
    testimonial,
    index,
    layout = false,
    onCardClose = () => { },
    onSelect = () => { },
    backgroundImage = "https://images.unsplash.com/photo-1686806372726-388d03ff49c8?q=80&w=3087&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
}: {
    testimonial: iTestimonial;
    index: number;
    layout?: boolean;
    onCardClose?: () => void;
    onSelect?: () => void;
    backgroundImage?: string;
}) => {
    return (
        <motion.button
            layoutId={layout ? `card-${testimonial.name}` : undefined}
            onClick={onSelect}
            className=""
            whileHover={{
                rotateX: 2,
                rotateY: 2,
                rotate: 3,
                scale: 1.02,
                transition: { duration: 0.3, ease: "easeOut" },
            }}
        >
            <div
                className={`${index % 2 === 0 ? "rotate-0" : "-rotate-0"} rounded-3xl glass-panel h-[280px] md:h-[315px] w-52 md:w-56 overflow-hidden flex flex-col items-center justify-center relative z-10 shadow-xl group border-2 border-transparent hover:border-primary-500/50 transition-all duration-300 bg-gradient-to-br from-white/5 to-white/10`}
            >
                <div className="absolute opacity-40 group-hover:opacity-60 transition-opacity duration-500" style={{ inset: "-1px 0 0" }}>
                    <div className="absolute inset-0">
                        <Image
                            className="block w-full h-full object-center object-cover"
                            src={backgroundImage}
                            alt="Background layer"
                            fill
                            style={{ objectFit: 'cover' }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
                    </div>
                </div>
                <ProfileImage src={testimonial.profileImage} alt={testimonial.name} />
                <motion.p
                    layoutId={layout ? `title-${testimonial.name}` : undefined}
                    className="text-[var(--text-primary)] text-xl md:text-2xl font-bold text-center mt-4 px-4 relative z-10"
                >
                    {testimonial.name}
                </motion.p>
                <motion.p
                    layoutId={layout ? `category-${testimonial.name}` : undefined}
                    className="text-theme-yellow text-sm font-medium tracking-wider uppercase text-center mt-2 relative z-10"
                >
                    {testimonial.designation}
                </motion.p>
                <motion.p
                    className="text-[var(--text-secondary)] text-sm text-center mt-4 px-4 line-clamp-3 relative z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                >
                    {testimonial.description}
                </motion.p>
            </div>
        </motion.button>
    );
};

const ProfileImage = ({ src, alt, ...rest }: ImageProps) => {
    const [isLoading, setLoading] = useState(true);

    return (
        <div className="w-[90px] h-[90px] md:w-[120px] md:h-[120px] overflow-hidden rounded-full border-4 border-[var(--border-color)] shadow-lg aspect-[1/1] flex-none relative z-10">
            <Image
                className={cn(
                    "transition duration-300 absolute top-0 inset-0 rounded-inherit object-cover",
                    isLoading ? "blur-sm" : "blur-0",
                )}
                onLoad={() => {
                    return setLoading(false);
                }}
                src={src}
                width={150}
                height={150}
                loading="lazy"
                decoding="async"
                blurDataURL={typeof src === "string" ? src : undefined}
                alt={alt || "Profile image"}
                {...rest}
            />
        </div>
    );
};

// Export the components
export { Carousel, TestimonialCard, ProfileImage };

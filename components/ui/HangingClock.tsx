'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useMotionValueEvent, AnimatePresence } from 'framer-motion';
import styles from './HangingClock.module.css';

interface HangingClockProps {
    scale?: number;
    className?: string;
}

export default function HangingClock({ scale = 1, className }: HangingClockProps) {
    const hrsRef = useRef<HTMLDivElement>(null);
    const minRef = useRef<HTMLDivElement>(null);
    const secRef = useRef<HTMLDivElement>(null);

    // Time state
    const [time, setTime] = useState({ hours: 0, minutes: 0, seconds: 0, ampm: 'AM' });

    // Scroll Visibility Logic
    const { scrollY } = useScroll();
    const [isVisible, setIsVisible] = useState(true);

    useMotionValueEvent(scrollY, "change", (latest) => {
        const previous = scrollY.getPrevious() || 0;
        // Hide if scrolling down and moved more than 10px
        if (latest > previous && latest > 10) {
            setIsVisible(false);
        } else {
            // Show if scrolling up
            setIsVisible(true);
        }
    });

    useEffect(() => {
        const updateClock = () => {
            const day = new Date();

            const hours = day.getHours();
            const minutes = day.getMinutes();
            const seconds = day.getSeconds();
            const ampm = hours >= 12 ? 'PM' : 'AM';

            setTime({ hours: hours % 12 || 12, minutes, seconds, ampm });
        };

        const interval = setInterval(updateClock, 1000);
        updateClock(); // Initial call
        return () => clearInterval(interval);
    }, []);

    const formatTime = (t: number) => (t < 10 ? '0' + t : t);

    // Calculate angles for clock hands
    const hh = time.hours * 30 + time.minutes * 0.5; // Smooth hour hand
    const mm = time.minutes * 6;
    const ss = time.seconds * 6;

    return (
        <AnimatePresence mode='wait'>
            {isVisible && (
                <motion.div
                    layout // Ensure smooth layout changes
                    className={`${styles.clockContainer} ${className || ''}`}
                    style={{
                        transformOrigin: 'top center',
                        scale
                    }}
                    initial={{ y: -150, opacity: 0 }}
                    animate={{ y: 0, opacity: 1, scale: scale }}
                    exit={{ y: -150, opacity: 0, transition: { duration: 0.3 } }}
                    transition={{ type: "spring", stiffness: 120, damping: 15 }}

                    // Interactivity
                    drag
                    dragConstraints={{ left: -30, right: 30, top: 0, bottom: 20 }} // Limit swing
                    dragElastic={0.2}
                    whileHover={{ scale: scale * 1.05, rotate: 2 }} // Subtle swing on hover
                    whileTap={{ scale: scale * 0.95 }}
                >
                    {/* The visible thread */}
                    <div className={styles.thread}></div>

                    <div className={styles.clock}>
                        <div className={styles.bubbleWrap}>
                            <div className={styles.bubblesBg}>
                                {[15, 12, 18, 22, 20, 23, 13, 18, 28, 24, 15, 21].map((speed, i) => (
                                    <span key={i} style={{ '--i': speed } as React.CSSProperties}></span>
                                ))}
                            </div>
                        </div>

                        <div className={`${styles.borderCircle} ${styles.borderCircle1}`}></div>
                        <div className={`${styles.borderCircle} ${styles.borderCircle2}`}></div>
                        <div className={`${styles.borderCircle} ${styles.borderCircle3}`}></div>

                        {/* Hands - Animated with Framer Motion */}
                        <motion.div
                            className={`${styles.innerCircle} ${styles.innerCircle1} ${styles.sec}`}
                            animate={{ rotate: ss }}
                            transition={{ type: "spring", stiffness: 300, damping: 10 }} // Ticking effect
                            style={{ transformOrigin: 'center' }} // Rotate the CONTAINER around its center
                        >
                            <div className={styles.hand}></div>
                        </motion.div>

                        <motion.div
                            className={`${styles.innerCircle} ${styles.innerCircle2} ${styles.min}`}
                            animate={{ rotate: mm }}
                            transition={{ type: "spring", stiffness: 100, damping: 15 }}
                            style={{ transformOrigin: 'center' }}
                        >
                            <div className={styles.hand}></div>
                        </motion.div>

                        <motion.div
                            className={`${styles.innerCircle} ${styles.innerCircle3} ${styles.hrs}`}
                            animate={{ rotate: hh }}
                            transition={{ type: "spring", stiffness: 50, damping: 20 }}
                            style={{ transformOrigin: 'center' }}
                        >
                            <div className={styles.hand}></div>
                        </motion.div>

                        {/* Numbers */}
                        {Array.from({ length: 12 }).map((_, i) => (
                            <span key={i} className={styles.numberSpan} style={{ '--i': i + 1 } as React.CSSProperties}>
                                <b>{i + 1}</b>
                            </span>
                        ))}

                        {/* Digital Clock */}
                        {/* The Wrapper swings */}
                        <div className={styles.digitalTimeWrap}>
                            <div className={styles.digitalTime}>
                                <div>{formatTime(time.hours)}</div>
                                <div>{formatTime(time.minutes)}</div>
                                <div>{formatTime(time.seconds)}</div>
                                <div className={styles.ampm}>{time.ampm}</div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

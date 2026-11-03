'use client';
import { useState, useEffect } from 'react';

export default function DigitalClockSimple() {
    const [time, setTime] = useState<string>('');

    useEffect(() => {
        const update = () => {
            const now = new Date();
            setTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        };
        update();
        const interval = setInterval(update, 1000);
        return () => clearInterval(interval);
    }, []);

    if (!time) return <span className="opacity-0">00:00</span>; // Prevent hydration mismatch

    return <span>{time}</span>;
}

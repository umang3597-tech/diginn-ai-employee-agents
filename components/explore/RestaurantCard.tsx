'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';

export default function RestaurantCard({ restaurant }: any) {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const hasImages = restaurant.images && restaurant.images.length > 0;
    const images = hasImages ? restaurant.images : [];

    const nextImage = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (hasImages) {
            setCurrentImageIndex((prev: number) => (prev + 1) % images.length);
        }
    };

    const prevImage = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (hasImages) {
            setCurrentImageIndex((prev: number) => (prev - 1 + images.length) % images.length);
        }
    };

    const linkHref = restaurant.slug ? `/restaurants/${restaurant.slug}` : `/restaurants/${restaurant._id || restaurant.id}`;
    return (
        <Link href={linkHref}>
            <div className="glass-panel rounded-2xl overflow-hidden hover:transform hover:-translate-y-1 transition-all duration-300 group">
                <div className="relative h-48 w-full group/image bg-white/5">
                    {hasImages ? (
                        <>
                            <Image
                                src={images[currentImageIndex]}
                                alt={restaurant.name}
                                fill
                                className="object-cover transition-transform duration-500"
                            />

                            {/* Image Navigation Arrows (visible on hover) */}
                            {images.length > 1 && (
                                <>
                                    <button
                                        onClick={prevImage}
                                        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-1 rounded-full opacity-0 group-hover/image:opacity-100 transition-opacity hover:bg-black/70"
                                    >
                                        ←
                                    </button>
                                    <button
                                        onClick={nextImage}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-1 rounded-full opacity-0 group-hover/image:opacity-100 transition-opacity hover:bg-black/70"
                                    >
                                        →
                                    </button>
                                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                                        {images.map((_: any, idx: number) => (
                                            <div
                                                key={idx}
                                                className={`w-1.5 h-1.5 rounded-full ${idx === currentImageIndex ? 'bg-white' : 'bg-white/50'}`}
                                            />
                                        ))}
                                    </div>
                                </>
                            )}
                        </>
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-gray-500 gap-2">
                            <span className="text-2xl">📷</span>
                            <span className="text-sm font-medium">Photos not available</span>
                        </div>
                    )}

                </div>

                <div className="p-4">
                    <div className="flex justify-between items-start">
                        <h3 className="text-lg font-bold text-white truncate">{restaurant.name}</h3>
                        <span className="text-xs text-primary-400 bg-primary-500/10 px-2 py-1 rounded-full whitespace-nowrap ml-2">
                            {Array.isArray(restaurant.cuisine) ? restaurant.cuisine.slice(0, 2).join(', ') : restaurant.cuisine}
                        </span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-400 mt-2">
                        <span>📍</span>
                        <span>{restaurant.city || restaurant.region_normalized}</span>
                    </div>
                </div>
            </div>
        </Link>
    );
}

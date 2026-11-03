'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { motion } from 'framer-motion';
import BookingModal from '@/components/booking/BookingModal';
import { useCart } from '@/context/CartContext';

// Mock data for fallback
// MOCK_RESTAURANT removed to force real data usage

export default function RestaurantDetail() {
    const params = useParams() as { slug: string };
    const [restaurant, setRestaurant] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('menu'); // menu, info, reviews, photos
    const [isBookingOpen, setIsBookingOpen] = useState(false);
    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const { addToCart } = useCart();

    useEffect(() => {
        const fetchRestaurant = async () => {
            setLoading(true);
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://diginn-backend.vercel.app'}/api/restaurants/${params.slug}`);
                if (!res.ok) {
                    const errorData = await res.json().catch(() => ({}));
                    console.error('API Error:', res.status, errorData);
                    throw new Error('Failed to fetch');
                }
                const data = await res.json();
                setRestaurant(data);
            } catch (error) {
                console.error('Error fetching restaurant:', error);
                setRestaurant(null);
            } finally {
                setLoading(false);
            }
        };

        if (params.slug) {
            fetchRestaurant();
        }
    }, [params.slug]);

    if (loading) return <div className="min-h-screen bg-dark-bg flex items-center justify-center text-white">Loading...</div>;
    if (!restaurant) return <div className="min-h-screen bg-dark-bg flex items-center justify-center text-white">Restaurant not found</div>;

    const images = restaurant.images || restaurant.photos || ['https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1000&q=80'];

    // Ensure we have at least 5 images for the grid by repeating if necessary
    const gridImages = [...images];
    while (gridImages.length < 5) {
        gridImages.push(images[0]);
    }

    return (
        <div className="min-h-screen bg-dark-bg pb-20 pt-24 px-4 md:px-8">
            <div className="max-w-7xl mx-auto">
                {/* 1. Photo Grid - Desktop */}
                <div className="hidden md:grid md:grid-cols-4 grid-rows-2 gap-2 h-[500px] mb-8 rounded-3xl overflow-hidden">
                    {/* Main Image (Large) */}
                    <div className="md:col-span-2 md:row-span-2 relative h-full">
                        <Image
                            src={gridImages[0]}
                            alt={restaurant.name}
                            fill
                            priority
                            sizes="50vw"
                            className="object-cover hover:scale-105 transition-transform duration-700"
                        />
                    </div>
                    {/* Secondary Images */}
                    <div className="relative h-full">
                        <Image src={gridImages[1]} alt="Ambience" fill sizes="25vw" className="object-cover hover:scale-105 transition-transform duration-700" />
                    </div>
                    <div className="relative h-full">
                        <Image src={gridImages[2]} alt="Food" fill sizes="25vw" className="object-cover hover:scale-105 transition-transform duration-700" />
                    </div>
                    <div className="relative h-full">
                        <Image src={gridImages[3]} alt="Detail" fill sizes="25vw" className="object-cover hover:scale-105 transition-transform duration-700" />
                    </div>
                    <div className="relative h-full group cursor-pointer" onClick={() => setActiveTab('photos')}>
                        <Image src={gridImages[4]} alt="More" fill sizes="25vw" className="object-cover group-hover:scale-105 transition-transform duration-700" />
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center group-hover:bg-black/40 transition-colors">
                            <span className="text-white font-semibold flex items-center gap-2">
                                <span className="text-xl">📷</span> Show all photos
                            </span>
                        </div>
                    </div>
                </div>

                {/* 1. Photo Carousel - Mobile */}
                <div className="md:hidden mb-6">
                    <div className="relative h-[280px] rounded-2xl overflow-hidden">
                        <Image
                            src={gridImages[activeImageIndex]}
                            alt={restaurant.name}
                            fill
                            priority
                            sizes="100vw"
                            className="object-cover"
                        />
                        {/* Navigation arrows */}
                        {gridImages.length > 1 && (
                            <>
                                <button
                                    onClick={() => setActiveImageIndex((prev) => (prev - 1 + gridImages.length) % gridImages.length)}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
                                >
                                    ←
                                </button>
                                <button
                                    onClick={() => setActiveImageIndex((prev) => (prev + 1) % gridImages.length)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
                                >
                                    →
                                </button>
                                {/* Dots indicator */}
                                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                                    {gridImages.slice(0, Math.min(gridImages.length, 5)).map((_, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => setActiveImageIndex(idx)}
                                            className={`w-2 h-2 rounded-full transition-all ${idx === activeImageIndex ? 'bg-white w-4' : 'bg-white/50'}`}
                                        />
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                    {/* Show all photos button */}
                    <button
                        onClick={() => setActiveTab('photos')}
                        className="w-full mt-3 py-2.5 text-sm text-gray-300 border border-white/10 rounded-xl hover:bg-white/5 transition-colors flex items-center justify-center gap-2"
                    >
                        <span>📷</span> View all {images.length} photos
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Content */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Header Info */}
                        <div>
                            <div className="flex justify-between items-start">
                                <h1 className="text-3xl md:text-5xl font-bold text-white mb-2">{restaurant.name}</h1>
                                {/* Mobile Booking Button */}
                                <button
                                    onClick={() => setIsBookingOpen(true)}
                                    className="lg:hidden bg-primary-500 text-white px-4 py-2 rounded-full font-semibold text-sm"
                                >
                                    Book Table
                                </button>
                            </div>

                            <div className="flex flex-wrap items-center gap-4 text-gray-300 text-sm md:text-base mb-4">
                                <span className="flex items-center gap-1 bg-green-500/20 text-green-400 px-2 py-0.5 rounded-md text-xs font-bold">
                                    ★ {restaurant.rating}
                                </span>
                                <span>|</span>
                                <span>€{restaurant.avgPrice} for two</span>
                                <span>|</span>
                                <span className="text-green-400">Open</span>
                                <span>•</span>
                                <span>{restaurant.openHours || '11:00 AM to 11:00 PM'}</span>
                            </div>

                            <p className="text-gray-400 mb-6 flex items-start gap-2">
                                <span className="mt-1">📍</span>
                                {restaurant.address || restaurant.formatted_address || restaurant.city}
                            </p>

                            {/* Action Buttons */}
                            <div className="flex flex-wrap gap-3">
                                <a
                                    href={
                                        restaurant.googleMapsUrl ||
                                        (restaurant.location && restaurant.location.lat && restaurant.location.lng ?
                                            `https://www.google.com/maps/search/?api=1&query=${restaurant.location.lat},${restaurant.location.lng}` :
                                            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${restaurant.name} ${restaurant.address || ''} ${restaurant.city || ''}`)}`)
                                    }
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 px-6 py-2.5 rounded-full border border-dark-border hover:bg-white/10 text-white transition-colors"
                                >
                                    <span>📍</span> Directions
                                </a>
                                <button className="flex items-center gap-2 px-6 py-2.5 rounded-full border border-dark-border hover:bg-white/10 text-white transition-colors">
                                    <span>🔗</span> Share
                                </button>
                                <button className="flex items-center gap-2 px-6 py-2.5 rounded-full border border-dark-border hover:bg-white/10 text-white transition-colors">
                                    <span>📞</span> Call
                                </button>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="border-b border-dark-border sticky top-20 bg-dark-bg/95 backdrop-blur z-20 pt-4">
                            <div className="flex gap-8 overflow-x-auto pb-1 hide-scrollbar">
                                {['menu', 'info', 'photos', 'reviews'].map((tab) => (
                                    <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab)}
                                        className={`pb-4 text-lg font-medium capitalize whitespace-nowrap transition-colors relative ${activeTab === tab ? 'text-primary-400' : 'text-gray-400 hover:text-white'
                                            }`}
                                    >
                                        {tab}
                                        {activeTab === tab && (
                                            <motion.div
                                                layoutId="activeTabDetail"
                                                className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-500"
                                            />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Tab Content */}
                        <div className="min-h-[400px]">
                            {/* Menu Tab */}
                            {activeTab === 'menu' && (
                                <>
                                    {Array.isArray(restaurant.menu) && restaurant.menu.length > 0 ? (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {restaurant.menu.map((item: any) => (
                                                <div key={item._id} className="border border-dark-border p-4 rounded-xl hover:bg-white/5 transition-colors flex justify-between gap-4">
                                                    <div>
                                                        <div className="flex items-center gap-2 mb-1">
                                                            {item.isVeg ? <span className="text-green-500 text-xs border border-green-500 px-1 rounded">Veg</span> : null}
                                                            <h3 className="text-white font-semibold">{item.name}</h3>
                                                        </div>
                                                        <p className="text-gray-400 text-sm line-clamp-2">{item.description}</p>
                                                        <span className="text-white font-bold block mt-2">€{item.price}</span>
                                                    </div>
                                                    <div className="flex flex-col justify-between items-end">
                                                        <button
                                                            onClick={() => addToCart(item)}
                                                            className="bg-white/10 text-primary-400 px-4 py-1 rounded-lg text-sm font-bold hover:bg-primary-500 hover:text-white transition-all"
                                                        >
                                                            ADD
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (typeof restaurant.menu === 'string' && restaurant.menu) || restaurant.menuUrl || restaurant.menu_url ? (
                                        <div className="text-center py-12 border border-dashed border-dark-border rounded-2xl">
                                            <h3 className="text-xl text-white mb-4">View Menu</h3>
                                            <a
                                                href={(restaurant.menu || restaurant.menuUrl || restaurant.menu_url).startsWith('http') ? (restaurant.menu || restaurant.menuUrl || restaurant.menu_url) : `${process.env.NEXT_PUBLIC_API_URL || 'https://diginn-backend.vercel.app'}${restaurant.menu || restaurant.menuUrl || restaurant.menu_url}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="bg-primary-500 text-white px-6 py-2 rounded-full inline-block hover:bg-primary-600"
                                            >
                                                Open PDF Menu
                                            </a>
                                        </div>
                                    ) : (
                                        <div className="text-gray-500 text-center py-10">Menu not currently available</div>
                                    )}
                                </>
                            )}

                            {/* Info Tab */}
                            {activeTab === 'info' && (
                                <div className="space-y-6">
                                    <div className="glass-panel p-6 rounded-2xl border border-white/5">
                                        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                                            <span className="text-yellow-400">✨</span> About the place
                                        </h3>
                                        <p className="text-gray-300 leading-relaxed">
                                            {restaurant.about || restaurant.description || restaurant.long_description || 'No description available.'}
                                        </p>
                                    </div>

                                    {/* Cuisines Card */}
                                    <div className="glass-panel p-6 rounded-2xl border border-white/5">
                                        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                                            <span className="text-orange-400">🍲</span> Cuisines
                                        </h3>
                                        <div className="flex flex-wrap gap-2">
                                            {[].concat(restaurant.cuisine).map((c: any, i) => (
                                                <span key={i} className="px-3 py-1 rounded-full border border-white/10 text-gray-300 text-sm">{c}</span>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Contact Details */}
                                    <div className="glass-panel p-6 rounded-2xl border border-white/5">
                                        <h3 className="text-xl font-bold text-white mb-4">Contact</h3>
                                        <div className="space-y-2 text-gray-300">
                                            <p>📞 {restaurant.phone || restaurant.restaurantPhone || 'Not available'}</p>
                                            <p>🌐 {restaurant.website ? <a href={restaurant.website} className="text-primary-400 underline">Visit Website</a> : 'Not available'}</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Photos Tab */}
                            {activeTab === 'photos' && (
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {(restaurant.images || restaurant.photos || []).map((img: string, idx: number) => (
                                        <div key={idx} className="relative aspect-square rounded-xl overflow-hidden cursor-pointer">
                                            <Image src={img} alt="Gallery" fill sizes="(max-width: 768px) 50vw, 33vw" className="object-cover hover:scale-110 transition-transform duration-500" />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Sticky Sidebar */}
                    <div className="hidden lg:block relative">
                        {/* We use sticky positioning. The parent container must allow it. */}
                        <div className="sticky top-24">
                            <div className="glass-panel rounded-3xl p-6 border border-white/10 shadow-xl bg-dark-surface/50 backdrop-blur-md">
                                <h3 className="text-2xl font-bold text-white mb-6">Book a table</h3>

                                <div className="space-y-4 mb-6">
                                    {/* Date Selector Visual */}
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Date</label>
                                        <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex justify-between items-center cursor-pointer hover:bg-white/10 transition-colors">
                                            <span className="text-white">Today, 14 Jan</span>
                                            <span className="text-gray-500">▼</span>
                                        </div>
                                    </div>

                                    {/* Guests Selector Visual */}
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Guests</label>
                                        <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex justify-between items-center cursor-pointer hover:bg-white/10 transition-colors">
                                            <span className="text-white">2 Guests</span>
                                            <span className="text-gray-500">▼</span>
                                        </div>
                                    </div>
                                    {/* Time Selector Visual */}
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Time</label>
                                        <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex justify-between items-center cursor-pointer hover:bg-white/10 transition-colors">
                                            <span className="text-white">08:00 PM</span>
                                            <span className="text-gray-500">▼</span>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={() => setIsBookingOpen(true)}
                                    className="w-full bg-primary-500 hover:bg-primary-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-primary-500/20 transition-all transform hover:-translate-y-1"
                                >
                                    Confirm Booking
                                </button>

                                <div className="mt-4 text-center">
                                    <p className="text-xs text-gray-500">No booking fees • 100% verified</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <BookingModal
                isOpen={isBookingOpen}
                onClose={() => setIsBookingOpen(false)}
                restaurantName={restaurant.name}
            />
        </div>
    );
}

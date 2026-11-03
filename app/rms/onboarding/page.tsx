'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, Upload, Loader2, UtensilsCrossed, CheckCircle } from 'lucide-react';
import api from '@/lib/api';

const CUISINES = [
    'Italian', 'Chinese', 'Indian', 'Mexican', 'Japanese', 'American', 'Thai', 'French', 'Mediterranean', 'Other'
];

const DINING_CATEGORIES = [
    'Single', 'Couple Dine', 'Family', 'Group Gathering', 'Corporate Events', 'Live Fest & Movies'
];

export default function OnboardingPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        restaurantName: '',
        cuisine: '',
        phone: '',
        diningCategories: [] as string[],
        address: '',
        logo: null as File | null // We'll handle file upload logic later/mock it
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const toggleCategory = (cat: string) => {
        setFormData(prev => {
            if (prev.diningCategories.includes(cat)) {
                return { ...prev, diningCategories: prev.diningCategories.filter(c => c !== cat) };
            } else {
                return { ...prev, diningCategories: [...prev.diningCategories, cat] };
            }
        });
    };

    const handleNext = () => {
        if (step === 1) {
            if (!formData.restaurantName || !formData.cuisine || !formData.phone) {
                setError('Please fill in all required fields.');
                return;
            }
        }
        setError('');
        setStep(prev => prev + 1);
    };

    const handleBack = () => {
        setStep(prev => prev - 1);
    };

    const handleSubmit = async () => {
        if (!formData.address) {
            setError('Please enter your restaurant address.');
            return;
        }

        setIsLoading(true);
        setError('');

        try {
            // Retrieve user info if needed, or rely on auth token.
            // The API /api/restaurants expects { name, contact, location... }
            // and it infers ownerId from the logged-in user (from token).

            // 1. Create Restaurant
            const res = await api.post('/restaurants', {
                name: formData.restaurantName,
                cuisine: formData.cuisine,
                phone: formData.phone,
                diningCategories: formData.diningCategories,
                logo: '',
                address: formData.address,
                location: {
                    type: 'Point',
                    coordinates: [0, 0]
                },
                plan: 'free'
            });

            // 2. Store the new restaurant ID
            if (res.data._id) {
                localStorage.setItem('restaurantId', res.data._id);
            }

            // Redirect to dashboard
            router.push('/rms');
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.error?.message || err.response?.data?.message || 'Failed to create profile. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-dark-bg text-white flex items-center justify-center p-6">
            <div className="w-full max-w-2xl">

                {/* Header / Logo */}
                <div className="flex items-center gap-3 mb-8 justify-center">
                    <div className="w-10 h-10 bg-theme-green rounded-xl flex items-center justify-center">
                        <UtensilsCrossed size={20} className="text-dark-bg" />
                    </div>
                    <span className="font-bold text-xl">Diginn RMS Setup</span>
                </div>

                {/* Progress Bar */}
                <div className="mb-8">
                    <div className="flex justify-between text-sm text-gray-400 mb-2">
                        <span>Step {step} of 2: {step === 1 ? 'Basic Info' : 'Location & Address'}</span>
                        <span>{step === 1 ? '50%' : '100%'} Completed</span>
                    </div>
                    <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-theme-green transition-all duration-500 ease-out"
                            style={{ width: step === 1 ? '50%' : '100%' }}
                        />
                    </div>
                </div>

                <div className="glass-panel p-8 rounded-2xl border-white/5 bg-theme-dark relative overflow-hidden">
                    {/* Background decoration */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-theme-green/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                    <h2 className="text-3xl font-bold mb-2">Tell us about your business</h2>
                    <p className="text-gray-400 mb-8">Start by adding your restaurant&apos;s core details so we can personalize your experience.</p>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl mb-6 text-sm flex items-center gap-2">
                            <span className="block w-1.5 h-1.5 rounded-full bg-red-500" />
                            {error}
                        </div>
                    )}

                    <AnimatePresence mode="wait">
                        {step === 1 ? (
                            <motion.div
                                key="step1"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                className="space-y-6"
                            >
                                {/* Step 1 Form */}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-300">Restaurant Name</label>
                                    <input
                                        type="text"
                                        name="restaurantName"
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-theme-green focus:ring-1 focus:ring-theme-green transition-all"
                                        placeholder="e.g. The Golden Spoon"
                                        value={formData.restaurantName}
                                        onChange={handleInputChange}
                                        autoFocus
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-300">Cuisine Type</label>
                                        <div className="relative">
                                            <select
                                                name="cuisine"
                                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-theme-green focus:ring-1 focus:ring-theme-green transition-all appearance-none text-gray-300"
                                                value={formData.cuisine}
                                                onChange={handleInputChange}
                                            >
                                                <option value="" disabled>Select cuisine type</option>
                                                {CUISINES.map(c => <option key={c} value={c} className="bg-dark-bg">{c}</option>)}
                                            </select>
                                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                                                ▼
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-300">Business Phone Number</label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-theme-green focus:ring-1 focus:ring-theme-green transition-all"
                                            placeholder="+1 (555) 000-0000"
                                            value={formData.phone}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-300">Dining Categories</label>
                                    <div className="flex flex-wrap gap-2">
                                        {DINING_CATEGORIES.map(cat => {
                                            const isSelected = formData.diningCategories.includes(cat);
                                            return (
                                                <button
                                                    key={cat}
                                                    onClick={() => toggleCategory(cat)}
                                                    className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${isSelected
                                                        ? 'bg-theme-green text-dark-bg border-theme-green'
                                                        : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/30'
                                                        }`}
                                                >
                                                    {cat}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-300">Restaurant Logo</label>
                                    <div className="border-2 border-dashed border-white/10 rounded-xl p-8 flex flex-col items-center justify-center text-center hover:border-theme-green/50 transition-colors cursor-pointer bg-white/5">
                                        <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-3">
                                            <Upload size={20} className="text-theme-green" />
                                        </div>
                                        <p className="text-sm font-medium text-white">Click to upload or drag and drop</p>
                                        <p className="text-xs text-gray-500 mt-1">SVG, PNG, JPG or GIF (MAX. 5MB)</p>
                                    </div>
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="step2"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="space-y-6"
                            >
                                {/* Step 2 Form */}
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-300">Business Address</label>
                                    <input
                                        type="text"
                                        name="address"
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-theme-green focus:ring-1 focus:ring-theme-green transition-all"
                                        placeholder="123 Culinary Ave, Food City, FC 90210"
                                        value={formData.address}
                                        onChange={handleInputChange}
                                        autoFocus
                                    />
                                    <p className="text-xs text-gray-500">We will use this to confirm your service area.</p>
                                </div>

                                <div className="h-48 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
                                    <p className="text-gray-500 text-sm flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-theme-green animate-pulse" />
                                        Map verification coming soon
                                    </p>
                                </div>

                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Navigation Buttons */}
                    <div className="flex items-center justify-between mt-8 pt-6 border-t border-white/10">
                        {step === 1 ? (
                            <button
                                onClick={() => router.push('/rms/login')}
                                className="text-gray-400 hover:text-white transition-colors text-sm font-medium"
                            >
                                Cancel
                            </button>
                        ) : (
                            <button
                                onClick={handleBack}
                                className="text-gray-400 hover:text-white transition-colors text-sm font-medium flex items-center gap-2"
                            >
                                <ArrowLeft size={16} /> Back
                            </button>
                        )}

                        {step === 1 ? (
                            <button
                                onClick={handleNext}
                                className="bg-theme-green text-dark-bg font-bold py-2.5 px-6 rounded-xl hover:bg-green-400 transition-all flex items-center gap-2"
                            >
                                Next Step <ArrowRight size={18} />
                            </button>
                        ) : (
                            <button
                                onClick={handleSubmit}
                                disabled={isLoading}
                                className="bg-theme-green text-dark-bg font-bold py-2.5 px-6 rounded-xl hover:bg-green-400 transition-all flex items-center gap-2"
                            >
                                {isLoading ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle size={18} />}
                                Complete Setup
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

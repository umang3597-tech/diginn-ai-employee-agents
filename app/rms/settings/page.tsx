'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Save,
    Loader2,
    Building2,
    MapPin,
    Phone,
    Clock,
    Upload
} from 'lucide-react';
import api from '@/lib/api';
import { parseValidationErrors, isValidationError, getValidationDetails } from '@/lib/parseValidationErrors';
import { useRateLimit } from '@/hooks/useRateLimit';

// --- Types ---
interface RestaurantProfile {
    name: string;
    description: string;
    address: string;
    contact: string;
    cuisine: string;
}

export default function SettingsPage() {
    const queryClient = useQueryClient();
    const [successMsg, setSuccessMsg] = useState('');

    // Fetch Restaurant Profile
    const { data: restaurant, isLoading: isFetching } = useQuery({
        queryKey: ['restaurantProfile'],
        queryFn: async () => {
            const id = localStorage.getItem('restaurantId');
            if (!id) throw new Error("No ID found");
            const res = await api.get(`/restaurants/${id}`);
            return res.data;
        }
    });

    const [formData, setFormData] = useState<RestaurantProfile>({
        name: '',
        description: '',
        address: '',
        contact: '',
        cuisine: ''
    });

    // Field-level validation errors
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    // Rate limit tracking for this endpoint
    const { isLimited, remainingSeconds } = useRateLimit('/restaurants');

    // Sync data when loaded
    useEffect(() => {
        if (restaurant) {
            setFormData({
                name: restaurant.name || '',
                description: restaurant.description || '',
                address: restaurant.address || '',
                contact: restaurant.phone || restaurant.contact || '', // Handle varied field names
                cuisine: Array.isArray(restaurant.cuisine) ? restaurant.cuisine.join(', ') : (restaurant.cuisine || '')
            });
        }
    }, [restaurant]);

    const updateMutation = useMutation({
        mutationFn: async (data: RestaurantProfile) => {
            if (!restaurant?._id) throw new Error("No restaurant ID");
            return await api.put(`/restaurants/${restaurant._id}`, {
                name: data.name,
                description: data.description,
                address: data.address,
                phone: data.contact,
                cuisine: data.cuisine
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['restaurantProfile'] });
            setSuccessMsg('Profile updated successfully!');
            setFieldErrors({}); // Clear any previous errors
            setTimeout(() => setSuccessMsg(''), 3000);
        },
        onError: (error: any) => {
            // Parse and display field-level validation errors
            if (isValidationError(error)) {
                const details = getValidationDetails(error);
                const errors = parseValidationErrors(details, {
                    phone: 'contact', // Map backend field to form field
                });
                setFieldErrors(errors);
            }
        }
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear field error when user starts typing
        if (fieldErrors[name]) {
            setFieldErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        updateMutation.mutate(formData);
    };

    const isLoading = isFetching || updateMutation.isPending;

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white mb-1">Restaurant Settings</h1>
                <p className="text-gray-400">Manage your public profile and configurations</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Basic Info Section */}
                <div className="glass-panel p-6 rounded-2xl border border-white/5 bg-white/[0.02]">
                    <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                        <Building2 className="text-theme-green" size={24} />
                        <h2 className="text-lg font-bold text-white">Basic Information</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300">Restaurant Name</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                className={`w-full bg-white/5 border rounded-xl px-4 py-3 focus:outline-none text-white ${fieldErrors.name ? 'border-red-500 focus:border-red-500' : 'border-white/10 focus:border-theme-green'}`}
                            />
                            {fieldErrors.name && <p className="text-red-400 text-xs mt-1">{fieldErrors.name}</p>}
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300">Cuisine Type</label>
                            <input
                                type="text"
                                name="cuisine"
                                value={formData.cuisine}
                                onChange={handleChange}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-theme-green text-white"
                            />
                        </div>
                        <div className="md:col-span-2 space-y-2">
                            <label className="text-sm font-medium text-gray-300">Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={3}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-theme-green text-white resize-none"
                            />
                        </div>
                    </div>
                </div>

                {/* Location & Contact */}
                <div className="glass-panel p-6 rounded-2xl border border-white/5 bg-white/[0.02]">
                    <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                        <MapPin className="text-theme-green" size={24} />
                        <h2 className="text-lg font-bold text-white">Location & Contact</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300">Address</label>
                            <input
                                type="text"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-theme-green text-white"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300">Phone Number</label>
                            <input
                                type="text"
                                name="contact"
                                value={formData.contact}
                                onChange={handleChange}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-theme-green text-white"
                            />
                        </div>
                    </div>
                </div>

                {/* Banner Image Placeholder */}
                <div className="glass-panel p-6 rounded-2xl border border-white/5 bg-white/[0.02]">
                    <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                        <Upload className="text-theme-green" size={24} />
                        <h2 className="text-lg font-bold text-white">Establishment Photos</h2>
                    </div>

                    <div className="border-2 border-dashed border-white/10 rounded-xl p-8 flex flex-col items-center justify-center text-gray-400 hover:border-theme-green/50 hover:bg-white/5 transition-all cursor-pointer">
                        <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mb-2">
                            <Upload size={24} />
                        </div>
                        <p className="text-sm">Click to upload or drag and drop</p>
                        <p className="text-xs text-gray-500 mt-1">SVG, PNG, JPG or GIF (max. 800x400px)</p>
                    </div>
                </div>

                {/* Action Bar */}
                <div className="flex items-center justify-between pt-4">
                    {successMsg ? (
                        <span className="text-green-400 font-medium flex items-center gap-2">
                            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                            {successMsg}
                        </span>
                    ) : <span></span>}

                    <button
                        type="submit"
                        disabled={isLoading || isLimited}
                        className={`font-bold px-8 py-3 rounded-xl transition-all flex items-center gap-2 ${isLimited ? 'bg-gray-600 text-gray-400 cursor-not-allowed' : 'bg-theme-green text-dark-bg hover:bg-green-400'}`}
                    >
                        {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                        {isLimited ? `Wait ${remainingSeconds}s` : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
    );
}

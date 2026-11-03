'use client';

import { FilterState } from '@/hooks/useFilters';
import { FaCalendar, FaMapMarkerAlt, FaTags, FaEuroSign, FaTicketAlt } from 'react-icons/fa';
import { EVENT_SOURCES } from '@/constants/sources';
import { useLanguage } from '@/context/LanguageContext';

interface FilterPanelProps {
    filters: FilterState;
    updateFilter: (key: string, value: string | null) => void;
    clearFilters: () => void;
    className?: string;
    categories?: string[];
}

// Hardcoded for UI demo if API fails
const CITIES = ['Riga', 'Daugavpils', 'Liepaja', 'Jelgava', 'Jurmala'];

export default function FilterPanel({ filters, updateFilter, clearFilters, className = '', categories = [] }: FilterPanelProps) {
    const { t } = useLanguage();

    return (
        <div className={`space-y-8 p-6 bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-2xl backdrop-blur-xl h-fit ${className}`}>

            <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white">{t('filters.categories')}</h3>
                <button
                    onClick={clearFilters}
                    className="text-xs text-primary-400 hover:text-primary-300 underline"
                >
                    {t('filters.reset')}
                </button>
            </div>

            {/* Categories */}
            <div className="space-y-3">
                <div className="flex items-center gap-2 text-primary-400 font-medium pb-2 border-b border-white/10">
                    <FaTags /> <span>{t('filters.categoryLabel')}</span>
                </div>
                <div className="flex flex-col gap-2">
                    {['MOVIE', 'THEATRE', 'MUSIC', 'SPORTS', 'FAMILY', 'FESTIVAL'].map((cat) => (
                        <label key={cat} className="flex items-center gap-3 cursor-pointer group">
                            <input
                                type="radio"
                                name="category"
                                checked={filters.category === cat}
                                onChange={() => updateFilter('category', filters.category === cat ? null : cat)}
                                className="w-4 h-4 rounded-full border-gray-500 text-primary-500 focus:ring-primary-500 bg-transparent"
                            />
                            <span className={`text-sm group-hover:text-white transition-colors ${filters.category === cat ? 'text-white' : 'text-gray-400'}`}>
                                {t(`categories.${cat.toLowerCase()}`) !== `categories.${cat.toLowerCase()}`
                                    ? t(`categories.${cat.toLowerCase()}`)
                                    : cat.charAt(0) + cat.slice(1).toLowerCase()}
                            </span>
                        </label>
                    ))}
                </div>
            </div>

            {/* Source Filter */}
            <div className="space-y-3">
                <div className="flex items-center gap-2 text-primary-400 font-medium pb-2 border-b border-white/10">
                    <FaTicketAlt /> <span>{t('filters.providerLabel')}</span>
                </div>
                <div className="flex flex-col gap-2">
                    <select
                        value={filters.source || ''}
                        onChange={(e) => updateFilter('source', e.target.value || null)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary-500 [&>option]:bg-gray-900"
                    >
                        <option value="">{t('filters.allProviders')}</option>
                        {Object.values(EVENT_SOURCES).map((source) => (
                            <option key={source.id} value={source.id}>
                                {source.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Date Range */}
            <div className="space-y-3">
                <div className="flex items-center gap-2 text-primary-400 font-medium pb-2 border-b border-white/10">
                    <FaCalendar /> <span>{t('filters.dateRangeLabel')}</span>
                </div>
                <div className="space-y-2">
                    <div>
                        <label className="text-xs text-gray-500 mb-1 block">{t('filters.from')}</label>
                        <input
                            type="date"
                            value={filters.startDate || ''}
                            onChange={(e) => updateFilter('startDate', e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary-500"
                        />
                    </div>
                    <div>
                        <label className="text-xs text-gray-500 mb-1 block">{t('filters.to')}</label>
                        <input
                            type="date"
                            value={filters.endDate || ''}
                            onChange={(e) => updateFilter('endDate', e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary-500"
                        />
                    </div>
                </div>
            </div>

            {/* City */}
            <div className="space-y-3">
                <div className="flex items-center gap-2 text-primary-400 font-medium pb-2 border-b border-white/10">
                    <FaMapMarkerAlt /> <span>{t('filters.cityLabel')}</span>
                </div>
                <select
                    value={filters.city || ''}
                    onChange={(e) => updateFilter('city', e.target.value || null)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary-500 [&>option]:bg-gray-900"
                >
                    <option value="">{t('filters.allCities')}</option>
                    {CITIES.map(city => (
                        <option key={city} value={city}>{city}</option>
                    ))}
                </select>
            </div>

            {/* Price Range */}
            <div className="space-y-3">
                <div className="flex items-center gap-2 text-primary-400 font-medium pb-2 border-b border-white/10">
                    <FaEuroSign /> <span>{t('filters.maxPriceLabel')}</span>
                </div>
                <div>
                    <input
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={filters.maxPrice || 100}
                        onChange={(e) => updateFilter('maxPrice', e.target.value)}
                        className="w-full accent-primary-500"
                    />
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                        <span>€0</span>
                        <span>€{filters.maxPrice || 100}+</span>
                    </div>
                </div>
            </div>

        </div>
    );
}

'use client';

import { useState, Suspense } from 'react';
import { useFilters } from '@/hooks/useFilters';
import { useEvents } from '@/hooks/useEvents';
import FilterPanel from '@/components/events/FilterPanel';
import EventGrid from '@/components/events/EventGrid';
import SearchBar from '@/components/events/SearchBar';
import Pagination from '@/components/events/Pagination';
import { FaFilter } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

function EventsContent() {
    const { filters, updateFilter, clearFilters } = useFilters();
    const { events, loading, error, pagination } = useEvents(filters);
    const [showMobileFilters, setShowMobileFilters] = useState(false);

    const handleSearch = (value: string) => {
        updateFilter('search', value);
    };

    return (
        <div className="min-h-screen bg-[var(--background)] pt-24 pb-12 px-4 md:px-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold text-gradient mb-2">Live Events & Movies</h1>
                        <p className="text-[var(--text-secondary)]">Discover concerts, theatre, movies, and more</p>
                    </div>

                    <div className="w-full md:w-auto flex gap-2">
                        <SearchBar
                            value={filters.search || ''}
                            onChange={handleSearch}
                            className="w-full md:w-80"
                        />
                        <button
                            className="md:hidden p-4 bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-full text-white"
                            onClick={() => setShowMobileFilters(!showMobileFilters)}
                        >
                            <FaFilter />
                        </button>
                    </div>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Mobile Filter Drawer (AnimatePresence) */}
                    <AnimatePresence>
                        {showMobileFilters && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="lg:hidden overflow-hidden"
                            >
                                <FilterPanel
                                    filters={filters}
                                    updateFilter={updateFilter}
                                    clearFilters={clearFilters}
                                />
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Desktop Sidebar */}
                    <div className="hidden lg:block w-72 flex-shrink-0">
                        <FilterPanel
                            filters={filters}
                            updateFilter={updateFilter}
                            clearFilters={clearFilters}
                            className="sticky top-24"
                        />
                    </div>

                    {/* Main Content */}
                    <div className="flex-grow">
                        <EventGrid events={events} loading={loading} error={error} />

                        {!loading && !error && (
                            <Pagination
                                currentPage={pagination.current}
                                totalPages={pagination.pages}
                                onPageChange={(page) => updateFilter('page', page.toString())}
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function EventsPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-white">Loading...</div>}>
            <EventsContent />
        </Suspense>
    );
}

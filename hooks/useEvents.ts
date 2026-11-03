import { useState, useEffect } from 'react';
import { eventAPI, EventFilters } from '@/services/eventAPI';

export function useEvents(filters: EventFilters) {
    const [events, setEvents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [pagination, setPagination] = useState({ total: 0, pages: 1, current: 1 });

    useEffect(() => {
        let isMounted = true;

        const fetchEvents = async () => {
            setLoading(true);
            setError(null);
            try {
                // Ensure page is a number
                const apiFilters = {
                    ...filters,
                    page: Number(filters.page) || 1,
                    limit: Number(filters.limit) || 20
                };

                const data = await eventAPI.getEvents(apiFilters);

                if (isMounted) {
                    if (data.events) {
                        setEvents(data.events);
                        setPagination(data.pagination || { total: data.events.length, pages: 1, current: 1 });
                    } else if (data.data && Array.isArray(data.data)) {
                        setEvents(data.data);
                        setPagination({
                            total: data.total || data.data.length,
                            pages: data.pages || 1,
                            current: data.page || 1
                        });
                    } else if (Array.isArray(data)) {
                        setEvents(data);
                        setPagination({ total: data.length, pages: 1, current: 1 });
                    } else {
                        setEvents([]);
                    }
                }
            } catch (err) {
                if (isMounted) {
                    setError('Failed to load events. Please try again.');
                    console.error(err);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        const timeoutId = setTimeout(fetchEvents, 300);

        return () => {
            isMounted = false;
            clearTimeout(timeoutId);
        };
    }, [
        filters.category,
        filters.city,
        filters.startDate,
        filters.endDate,
        filters.minPrice,
        filters.maxPrice,
        filters.search,
        filters.page
    ]);

    return { events, loading, error, pagination };
}

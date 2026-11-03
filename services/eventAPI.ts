import api from '@/lib/api';

export interface EventFilters {
    category?: string;
    startDate?: string;
    endDate?: string;
    city?: string;
    minPrice?: number | string;
    maxPrice?: number | string;
    page?: number | string;
    limit?: number | string;
    search?: string;
    source?: string;
}


export const eventAPI = {
    getEvents: async (filters: EventFilters) => {
        try {
            const params = new URLSearchParams();

            if (filters.category && filters.category !== 'all') params.append('category', filters.category);
            if (filters.startDate) params.append('startDate', filters.startDate);
            if (filters.endDate) params.append('endDate', filters.endDate);
            if (filters.city && filters.city !== 'all') params.append('city', filters.city);
            if (filters.minPrice !== undefined) params.append('minPrice', filters.minPrice.toString());
            if (filters.maxPrice !== undefined) params.append('maxPrice', filters.maxPrice.toString());
            if (filters.page) params.append('page', filters.page.toString());
            if (filters.limit) params.append('limit', (filters.limit || 20).toString());
            if (filters.source && filters.source !== 'all') params.append('source', filters.source);

            const response = await api.get(`/v1/events?${params.toString()}`);
            return response.data;
        } catch (error) {
            console.error("API Error fetching events:", error);
            throw error;
        }
    },

    getEventById: async (id: string) => {
        try {
            const response = await api.get(`/v1/events/${id}`);
            return response.data;
        } catch (error) {
            console.error(`API Error fetching event ${id}:`, error);
            throw error;
        }
    },

    searchEvents: async (query: string) => {
        const response = await api.get(`/v1/search?q=${encodeURIComponent(query)}`);
        return response.data;
    },

    getCategories: async () => {
        try {
            const response = await api.get('/v1/categories');
            return response.data;
        } catch (error) {
            console.warn("Failed to fetch categories, using defaults", error);
            return ["MOVIE", "THEATRE", "MUSIC", "SPORTS", "FAMILY", "FESTIVAL", "SEMINAR"];
        }
    },

    getVenues: async (city: string) => {
        const response = await api.get(`/v1/venues?city=${city}`);
        return response.data;
    }
};

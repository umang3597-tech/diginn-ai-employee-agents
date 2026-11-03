import api from '@/lib/api';

export const bookingAPI = {
    redirectToBooking: async (eventId: string) => {
        const response = await api.post(`/v1/bookings/${eventId}/redirect`);
        return response.data;
    }
};

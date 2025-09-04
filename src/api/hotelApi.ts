import axios from 'axios';
import { ApiHotels, EnrichedApiHotel } from '../types/booking-api';

export const getHotels = async (args: any, token?: string): Promise<{ data: ApiHotels; metadata: any }> => {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const resp = await axios.get<{ data: ApiHotels; metadata: any }>(
        `${import.meta.env.VITE_REACT_APP_API_URL}/api/hotels/chat-search`,
        {
            params: { ...args },
            headers,
            withCredentials: true,
        },
    );
    console.log(resp.data);
    return resp.data;
};

export const getHotelDetails = async (args: any, token?: string): Promise<EnrichedApiHotel> => {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const resp = await axios.get<EnrichedApiHotel>(`${import.meta.env.VITE_REACT_APP_API_URL}/api/hotels/details`, {
        params: { ...args },
        headers,
        withCredentials: true,
    });
    console.log(resp.data);
    return resp.data;
};

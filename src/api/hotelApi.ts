import axios from 'axios';
import { ApiHotels, EnrichedApiHotel } from '../types/booking-api';
import { getHotelDetailsResponse, GetHotelsResponse } from '../types/responses';

export const getHotels = async (args: any, token?: string): Promise<{ data: GetHotelsResponse; metadata: any }> => {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const resp = await axios.get<{ data: GetHotelsResponse; metadata: any }>(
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

export const getHotelDetails = async (
    args: { hotelCode: number; checkIn?: string; checkOut?: string },
    token?: string,
): Promise<getHotelDetailsResponse> => {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const resp = await axios.get<getHotelDetailsResponse>(
        `${import.meta.env.VITE_REACT_APP_API_URL}/api/hotels/details`,
        {
            params: { ...args },
            headers,
            withCredentials: true,
        },
    );
    console.log(resp.data, args);
    return resp.data;
};

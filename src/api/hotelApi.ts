import axios from "axios";
import { ApiHotels } from "../types/booking-api";

export const getHotels = async (args: any, token?: string): Promise<{data: ApiHotels, metadata: any}> => {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const resp = await axios.get<{data: ApiHotels, metadata: any}>(`${import.meta.env.VITE_REACT_APP_API_URL}/api/hotels/search`, {
        params: { ...args },
        headers,
        withCredentials: true,
    });
    console.log(resp.data)
    return resp.data;
};
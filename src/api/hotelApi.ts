import axios from 'axios';
import { ApiHotels, EnrichedApiHotel } from '../types/booking-api';
import { getHotelDetailsResponse, GetHotelsResponse } from '../types/responses';
import { SearchResultChatDto, SearchResultDto } from '../types/searchResultDto';
import { HotelPageDto } from '../types/hotelPageDto';
import { RoomOccupancyConfig } from '../types/general';

export const getHotels = async (args: any, token?: string): Promise<SearchResultChatDto> => {
  const headers: Record<string, string> = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const resp = await axios.get<SearchResultChatDto>(`${import.meta.env.VITE_REACT_APP_API_URL}/api/hotels/chat-search`, {
    params: { ...args },
    headers,
    withCredentials: true,
  });
  console.log(resp.data);
  return resp.data;
};

export const getHotelDetails = async (
  args: { hid: number; checkin?: string; checkout?: string; guests: RoomOccupancyConfig },
  token?: string,
): Promise<HotelPageDto> => {
  const headers: Record<string, string> = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const resp = await axios.post<HotelPageDto>(`${import.meta.env.VITE_REACT_APP_API_URL}/api/hotels/details`, args, {
    headers,
    withCredentials: true,
  });

  console.log(resp.data, args);
  return resp.data;
};

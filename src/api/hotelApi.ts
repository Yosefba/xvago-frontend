import axios from 'axios';
import { SearchResultChatDto, SearchResultDto, HotelFilters, AvailableFilters } from '../types/searchResultDto';
import { HotelPageDto } from '../types/hotelPageDto';
import { RoomOccupancyConfig, SearchResponse, SearchStatus } from '../types/general';
import { RoomAvailabilityDto } from '../types/RoomAvailabilityDto';

export interface ChatSearchRequest {
  destination?: string;
  region_id?: number;
  region_name?: string;
  check_in: string;
  check_out: string;
  hotel_name?: string;
  guests: RoomOccupancyConfig;
}

export const startHotelsSearch = async (args: ChatSearchRequest, token?: string): Promise<string> => {
  const headers: Record<string, string> = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const resp = await axios.post<SearchStatus>(`${import.meta.env.VITE_REACT_APP_API_URL}/api/hotels/chat-search`, args, {
    headers,
    withCredentials: true,
  });

  return resp.data.searchId;
};

export const waitForSearchCompletion = async (searchId: string, token?: string): Promise<void> => {
  const headers: Record<string, string> = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const checkStatus = async () => {
    const statusResp = await axios.post<SearchStatus>(
      `${import.meta.env.VITE_REACT_APP_API_URL}/api/hotels/chat-search/status`,
      { searchId },
      { headers, withCredentials: true },
    );
    return statusResp.data;
  };

  // Check immediately — maybe it’s done (cached)
  let status = await checkStatus();
  if (status.status === 'completed') return;
  if (status.status === 'failed') throw new Error(status.message || 'Search failed');

  // Then poll with exponential backoff
  let delay = 500;
  while (true) {
    await new Promise(resolve => setTimeout(resolve, delay));
    status = await checkStatus();

    if (status.status === 'completed') return;
    if (status.status === 'failed') throw new Error(status.message || 'Search failed');

    // Optional: exponential backoff up to a limit
    delay = Math.min(delay * 1.2, 5000);
  }
};

export const getSearchPage = async (
  searchId: string,
  page: number,
  pageSize: number = 20,
  filters?: HotelFilters,
  token?: string,
): Promise<SearchResultDto> => {
  const headers: Record<string, string> = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const resultsResp = await axios.post<SearchResultDto>(
    `${import.meta.env.VITE_REACT_APP_API_URL}/api/hotels/chat-search/results`,
    { searchId, page, pageSize, filters },
    {
      headers,
      withCredentials: true,
    },
  );

  return resultsResp.data;
};

export const getAvailableFilters = async (searchId: string, token?: string): Promise<AvailableFilters> => {
  const headers: Record<string, string> = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const resp = await axios.post<AvailableFilters>(
    `${import.meta.env.VITE_REACT_APP_API_URL}/api/hotels/chat-search/filters`,
    { searchId },
    {
      headers,
      withCredentials: true,
    },
  );

  return resp.data;
};

// Main function that maintains backward compatibility
export const hotelsSearch = async (args: ChatSearchRequest, token?: string): Promise<SearchResultDto> => {
  const searchId = await startHotelsSearch(args, token);
  await waitForSearchCompletion(searchId, token);
  return await getSearchPage(searchId, 1, 20, undefined, token);
};

export const getHotelPage = async (
  args: { hid: number; checkin?: string; checkout?: string; guests: RoomOccupancyConfig },
  token?: string,
): Promise<HotelPageDto> => {
  const headers: Record<string, string> = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const resp = await axios.post<HotelPageDto>(`${import.meta.env.VITE_REACT_APP_API_URL}/api/hotels/hotel-page`, args, {
    headers,
    withCredentials: true,
  });

  return resp.data;
};

export const getRoomAvailability = async (
  args: { hid: number; checkin: string; checkout: string; guests: RoomOccupancyConfig; searchId?: string },
  token?: string,
): Promise<RoomAvailabilityDto> => {
  const headers: Record<string, string> = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const resp = await axios.post<RoomAvailabilityDto>(`${import.meta.env.VITE_REACT_APP_API_URL}/api/hotels/hotel-rooms`, args, {
    headers,
    withCredentials: true,
  });

  return resp.data;
};

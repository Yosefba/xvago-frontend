import axios from 'axios';
import { SearchResultChatDto, SearchResultDto } from '../types/searchResultDto';
import { HotelPageDto } from '../types/hotelPageDto';
import { RoomOccupancyConfig, SearchResponse, SearchStatus } from '../types/general';

export const startHotelsSearch = async (args: any, token?: string): Promise<string> => {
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

  while (true) {
    await new Promise(resolve => setTimeout(resolve, 500));

    const statusResp = await axios.post<SearchStatus>(
      `${import.meta.env.VITE_REACT_APP_API_URL}/api/hotels/chat-search/status`,
      { searchId },
      {
        headers,
        withCredentials: true,
      },
    );

    const status = statusResp.data;

    if (status.status === 'completed') {
      return;
    } else if (status.status === 'failed') {
      throw new Error(status.message || 'Search failed');
    }
  }
};

export const getSearchPage = async (searchId: string, page: number, pageSize: number = 20, token?: string): Promise<SearchResultDto> => {
  const headers: Record<string, string> = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const resultsResp = await axios.post<SearchResultDto>(
    `${import.meta.env.VITE_REACT_APP_API_URL}/api/hotels/chat-search/results`,
    { searchId, page, pageSize },
    {
      headers,
      withCredentials: true,
    },
  );

  return resultsResp.data;
};

// Main function that maintains backward compatibility
export const hotelsSearch = async (args: any, token?: string): Promise<SearchResultDto> => {
  const searchId = await startHotelsSearch(args, token);
  await waitForSearchCompletion(searchId, token);
  return await getSearchPage(searchId, 1, 20, token);
};

export const getHotelDetails = async (
  args: { hid: number; checkin?: string; checkout?: string; guests: RoomOccupancyConfig },
  token?: string,
): Promise<HotelPageDto> => {
  const headers: Record<string, string> = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const resp = await axios.post<HotelPageDto>(`${import.meta.env.VITE_REACT_APP_API_URL}/api/hotels/hotel-page`, args, {
    headers,
    withCredentials: true,
  });

  console.log(resp.data, args);
  return resp.data;
};

// lib/api/favorites.ts
import { http } from './client';

export interface FavoriteHotel {
  favoriteId: string;
  hotelHid: number;
  favoritedAt: string;
  hotel: {
    hid: number;
    name: string;
    address: string;
    starRating: number;
    mainImage: string;
    images: string[];
    region: {
      name: string;
      countryCode: string;
    };
  };
}

export interface FavoritesResponse {
  count: number;
  favorites: FavoriteHotel[];
}

export interface CheckFavoriteResponse {
  isFavorite: boolean;
  favorite?: FavoriteHotel;
}

/**
 * Get all favorite hotels for the current user
 */
export const getAllFavorites = async (): Promise<FavoritesResponse> => {
  const { data } = await http.get<FavoritesResponse>('/favorites/hotels');
  return data;
};

/**
 * Add a hotel to favorites
 */
export const addToFavorites = async (hotelHid: number): Promise<FavoriteHotel> => {
  const { data } = await http.post<FavoriteHotel>('/favorites/hotels', { hotelHid });
  return data;
};

/**
 * Remove a hotel from favorites
 */
export const removeFromFavorites = async (hotelHid: number): Promise<{ message: string }> => {
  const { data } = await http.delete<{ message: string }>(`/favorites/hotels/${hotelHid}`);
  return data;
};

/**
 * Check if a hotel is favorited
 */
export const checkIfFavorited = async (hotelHid: number): Promise<CheckFavoriteResponse> => {
  const { data } = await http.get<CheckFavoriteResponse>(`/favorites/hotels/${hotelHid}/check`);
  return data;
};

/**
 * Get all favorite hotel IDs (lightweight check)
 */
export const getFavoriteIds = async (): Promise<number[]> => {
  const { data } = await http.get<FavoritesResponse>('/favorites/hotels?idsOnly=true');
  return data.favorites.map(fav => fav.hotelHid);
};

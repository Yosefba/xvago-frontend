// lib/api/destinations.ts
import { http } from './client'

export interface Destination {
  destination: string
  destinationLocalized: string
  imageUrl?: string
  imageSource?: 'r2' | 'pixabay'
}

export interface PopularDestinationsResponse {
  country: string
  locale: string
  domesticDestinations: Destination[]
  internationalDestinations: Destination[]
}

/**
 * Get popular destinations for the user's country
 * Country is auto-detected from CF-IPCountry header on backend
 * Locale is sent via Accept-Language header (set globally by client)
 */
export const getPopularDestinations =
  async (): Promise<PopularDestinationsResponse> => {
    const { data } = await http.get<PopularDestinationsResponse>(
      '/destinations/popular'
    )
    return data
  }
